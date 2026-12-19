import {
  Injectable,
  Logger,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema.js';

interface GoogleTokenInfo {
  sub: string;
  email: string;
  email_verified?: string | boolean;
  name?: string;
  picture?: string;
  aud?: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  avatar: string;
  role: 'customer' | 'admin';
  exp: number;
}

const ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || 'amankaziak1999@gmail.com'
).toLowerCase();
const ADMIN_NAME = 'aman kazi';

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async onModuleInit() {
    try {
      await this.userModel.findOneAndUpdate(
        { email: ADMIN_EMAIL },
        {
          $set: { role: 'admin' },
          $setOnInsert: {
            googleId: `seed-admin-${ADMIN_EMAIL}`,
            email: ADMIN_EMAIL,
            name: ADMIN_NAME,
            avatar: '',
          },
        },
        { upsert: true, new: true },
      );
      this.logger.log(`Ensured admin user (${ADMIN_EMAIL})`);
    } catch (err) {
      this.logger.warn(
        `Skipping admin user seed (MongoDB unavailable): ${(err as Error).message}`,
      );
    }
  }

  private get jwtSecret(): string {
    return process.env.JWT_SECRET || 'askfits-dev-jwt-secret-change-in-prod';
  }

  private signToken(payload: Omit<JwtPayload, 'exp'>): string {
    const header = Buffer.from(
      JSON.stringify({ alg: 'HS256', typ: 'JWT' }),
    ).toString('base64url');
    const body = Buffer.from(
      JSON.stringify({
        ...payload,
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
      }),
    ).toString('base64url');
    const sig = createHmac('sha256', this.jwtSecret)
      .update(`${header}.${body}`)
      .digest('base64url');
    return `${header}.${body}.${sig}`;
  }

  verifyToken(token: string): JwtPayload {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new UnauthorizedException('Invalid token');
    }
    const [header, body, sig] = parts;
    const expected = createHmac('sha256', this.jwtSecret)
      .update(`${header}.${body}`)
      .digest('base64url');

    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      throw new UnauthorizedException('Invalid token signature');
    }

    const payload = JSON.parse(
      Buffer.from(body, 'base64url').toString('utf8'),
    ) as JwtPayload;
    if (payload.exp < Math.floor(Date.now() / 1000)) {
      throw new UnauthorizedException('Token expired');
    }
    return payload;
  }

  async loginWithGoogle(credential: string) {
    if (!credential) {
      throw new UnauthorizedException('Missing Google credential');
    }

    const res = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
    );
    if (!res.ok) {
      throw new UnauthorizedException('Invalid Google ID token');
    }

    const info = (await res.json()) as GoogleTokenInfo;
    const configuredClientId = process.env.GOOGLE_CLIENT_ID;
    if (configuredClientId && info.aud !== configuredClientId) {
      throw new UnauthorizedException('Google client ID mismatch');
    }
    if (!info.sub || !info.email) {
      throw new UnauthorizedException('Incomplete Google profile');
    }

    const normalizedEmail = info.email.toLowerCase();
    const role: 'admin' | 'customer' =
      normalizedEmail === ADMIN_EMAIL ? 'admin' : 'customer';

    const user = await this.userModel.findOneAndUpdate(
      { $or: [{ googleId: info.sub }, { email: normalizedEmail }] },
      {
        $set: {
          googleId: info.sub,
          email: normalizedEmail,
          name: info.name || normalizedEmail.split('@')[0],
          avatar: info.picture || '',
          role,
        },
      },
      { upsert: true, new: true },
    );

    const token = this.signToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      role: user.role,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        role: user.role,
      },
    };
  }
}
