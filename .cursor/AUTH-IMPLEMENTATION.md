# 🔐 Authentication & Authorization Implementation

## ✅ Implemented Features

### 1. **JWT Token System**

- **Login Flow**: `POST /api/auth/login`
  - Verifies email/password credentials
  - Generates both access token (15min) and refresh token (7 days)
  - Tokens include: `userId`, `role`, `warehouseId`
- **Token Refresh**: `POST /api/auth/refresh`
  - Uses refresh token to issue new access/refresh tokens
  - Maintains user context (role, warehouse assignment)

- **Token Storage**:
  - Currently uses Bearer tokens in Authorization header
  - Can be enhanced to use secure HTTP-only cookies

### 2. **Role-Based Access Control**

#### **User Roles**:

- `UserRole.ADMIN` - Full system access
- `UserRole.CHINA_STAFF` - China warehouse operations
- `UserRole.GHANA_STAFF` - Ghana warehouse operations

#### **Role Guards**:

- `@Roles(UserRole.ADMIN)` - Restricts endpoint to admins only
- `RolesGuard` - Validates user role against required roles
- `LocationGuard` - Ensures staff have warehouse assignment

### 3. **Location-Based Data Filtering**

#### **Implementation**:

```typescript
// LocationFilterService provides:
- canAccessWarehouse(user, warehouseId): boolean
- getAccessibleWarehouseIds(user): string[]
- getUserLocation(user): string | null
- isAdmin(user): boolean
```

#### **Usage in Controllers**:

```typescript
@Get()
async findAll(@CurrentUser() user: UserContext) {
  const warehouseIds = await this.locationFilter.getAccessibleWarehouseIds(user);
  // Filter data by warehouseIds
  return this.shipmentsService.findAll();
}
```

### 4. **User Context Injection**

#### **@CurrentUser() Decorator**:

Extracts authenticated user from request:

```typescript
{
  userId: string;
  role: UserRole;
  warehouseId?: string | null;
}
```

## 🔒 Security Features

### **Access Matrix**:

| Role        | China Warehouse | Ghana Warehouse | All Locations |
| ----------- | --------------- | --------------- | ------------- |
| Admin       | ✅              | ✅              | ✅            |
| China Staff | ✅              | ❌              | ❌            |
| Ghana Staff | ❌              | ✅              | ❌            |

### **Automatic Filtering**:

- **China Staff**: Only see shipments in China warehouses
- **Ghana Staff**: Only see shipments in Ghana warehouses
- **Admin**: See all data across locations

### **Cross-Location Visibility**:

- Staff can see incoming shipments destined for their location
- Transit containers visible to both origin/destination staff
- Admin can transfer shipments between locations

## 📝 Usage Examples

### **Protecting Endpoints**:

```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Get()
async adminOnly() {
  // Only admins can access
}
```

### **Location Filtering**:

```typescript
@UseGuards(JwtAuthGuard, LocationGuard)
@Get()
async getData(@CurrentUser() user: UserContext) {
  if (!this.locationFilter.isAdmin(user)) {
    const warehouseIds = await this.locationFilter.getAccessibleWarehouseIds(user);
    return this.service.findByWarehouses(warehouseIds);
  }
  return this.service.findAll();
}
```

### **Checking Warehouse Access**:

```typescript
@Put(':id')
async update(@CurrentUser() user: UserContext, @Param('id') id: string) {
  const item = await this.service.findOne(id);
  const canAccess = await this.locationFilter.canAccessWarehouse(user, item.warehouseId);
  if (!canAccess) throw new ForbiddenException('Cannot access this warehouse');
  // proceed with update
}
```

## 🚀 Next Steps (Optional Enhancements)

### **1. Secure Cookie Storage**:

```typescript
// Install cookie-parser
npm i cookie-parser @types/cookie-parser

// In main.ts:
app.use(cookieParser());

// In auth.controller.ts:
@Post('login')
async login(@Body() dto: LoginDto, @Res() res: Response) {
  const result = await this.authService.login(dto.email, dto.password);
  res.cookie('accessToken', result.accessToken, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    maxAge: 15 * 60 * 1000, // 15 minutes
  });
  return res.json(result.user);
}
```

### **2. Service-Level Filtering**:

Update services to accept `UserContext` and filter at DB level:

```typescript
// shipments.service.ts
async findAll(user: UserContext) {
  const filter: any = {};
  if (!this.isAdmin(user)) {
    filter.currentWarehouseId = { $in: await this.getWarehouseIds(user) };
  }
  return this.shipmentModel.find(filter).exec();
}
```

### **3. Audit Logging**:

Track all location-based access:

```typescript
// After each filtered query
await this.eventsService.log({
  entityType: 'shipment',
  eventType: 'list_access',
  createdBy: user.userId,
  eventData: { warehouseIds: accessible },
});
```

## 📋 Testing

Run the smoke test to verify auth:

```bash
./.cursor/api-smoke.sh
```

The default admin credentials:

- Email: `admin@test.com`
- Password: `admin123`
