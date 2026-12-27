import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
  type RawBodyRequest,
} from '@nestjs/common';
import { AdminGuard, JwtAuthGuard, type AuthenticatedRequest } from '../auth/auth.guard.js';
import { AuthService } from '../auth/auth.service.js';
import { OrdersService, type RazorpayVerifyPayload } from './orders.service.js';
import type { Order, OrderStatus } from './order.schema.js';

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly authService: AuthService,
  ) {}

  private extractEmail(authHeader?: string): string | undefined {
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : '';
    if (!token) return undefined;
    try {
      return this.authService.verifyToken(token).email;
    } catch {
      return undefined;
    }
  }

  @Post()
  create(
    @Body() payload: Partial<Order>,
    @Headers('authorization') authHeader?: string,
  ) {
    return this.ordersService.create(payload, this.extractEmail(authHeader));
  }

  @Post('razorpay/create')
  createRazorpayOrder(
    @Body() payload: Partial<Order>,
    @Headers('authorization') authHeader?: string,
  ) {
    return this.ordersService.createRazorpayOrder(
      payload,
      this.extractEmail(authHeader),
    );
  }

  @Post('razorpay/verify')
  verifyRazorpayOrder(
    @Body() body: RazorpayVerifyPayload,
    @Headers('authorization') authHeader?: string,
  ) {
    return this.ordersService.verifyRazorpayAndCreateOrder(
      body,
      this.extractEmail(authHeader),
    );
  }

  @Post('razorpay/webhook')
  razorpayWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('x-razorpay-signature') signature: string,
  ) {
    return this.ordersService.handleRazorpayWebhook(req.rawBody, signature);
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  findMine(@Req() req: AuthenticatedRequest) {
    return this.ordersService.findByCustomerEmail(req.user!.email);
  }

  @Get()
  @UseGuards(JwtAuthGuard, AdminGuard)
  findAll(@Query('status') status?: string) {
    return this.ordersService.findAll(status);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, AdminGuard)
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: OrderStatus,
  ) {
    return this.ordersService.updateStatus(id, status);
  }
}
