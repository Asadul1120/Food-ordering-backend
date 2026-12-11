# Side Kitchen — Backend API

> Comprehensive backend documentation for the Side Kitchen food-ordering and restaurant-management platform.

This document describes the backend implementation found in the supplied `backendzip.zip` source archive. It is written for developers who need to install, understand, maintain, extend, test, or deploy the API.

**Source inventory:** 12 API modules, 74 active module route registrations, plus one root health-check route. These are source-code route registrations, not a claim that all endpoints have passed live integration tests.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [API Inventory at a Glance](#2-api-inventory-at-a-glance)
3. [Technology Stack](#3-technology-stack)
4. [Features and Business Modules](#4-features-and-business-modules)
5. [Roles and Permissions](#5-roles-and-permissions)
6. [Application Architecture](#6-application-architecture)
7. [Folder Structure](#7-folder-structure)
8. [API Conventions](#8-api-conventions)
9. [Complete API Documentation](#9-complete-api-documentation)
   - [Authentication](#91-authentication-module)
   - [Users](#92-users-module)
   - [Categories](#93-categories-module)
   - [Products](#94-products-module)
   - [Orders](#95-orders-module)
   - [Payments](#96-payments-module)
   - [Coupons](#97-coupons-module)
   - [Wishlists / Food Requests](#98-wishlists--food-requests-module)
   - [Restaurant Settings](#99-restaurant-settings-module)
   - [Pre-order Events](#910-pre-order-events-module)
   - [Reports](#911-reports-module)
   - [Content Pages](#912-content-pages-module)
10. [Authentication and Authorization](#10-authentication-and-authorization)
11. [Order and Pricing Workflow](#11-order-and-pricing-workflow)
12. [bKash Payment Workflow](#12-bkash-payment-workflow)
13. [Pre-order Reservation Workflow](#13-pre-order-reservation-workflow)
14. [Database Design](#14-database-design)
15. [Enums and Status Values](#15-enums-and-status-values)
16. [Middleware and Shared Utilities](#16-middleware-and-shared-utilities)
17. [Image Upload and Cloudinary](#17-image-upload-and-cloudinary)
18. [Email and OTP System](#18-email-and-otp-system)
19. [Environment Variables](#19-environment-variables)
20. [Installation and Local Setup](#20-installation-and-local-setup)
21. [Prisma Database Commands](#21-prisma-database-commands)
22. [Build and Run](#22-build-and-run)
23. [Error Handling](#23-error-handling)
24. [Security Notes](#24-security-notes)
25. [Code Review Findings and Items to Verify](#25-code-review-findings-and-items-to-verify)
26. [Deployment Checklist](#26-deployment-checklist)
27. [Testing Checklist](#27-testing-checklist)
28. [Troubleshooting](#28-troubleshooting)
29. [Important Files for Developers](#29-important-files-for-developers)
30. [Documentation Scope](#30-documentation-scope)

---

## 1. Project Overview

The Side Kitchen backend is a REST API built with **Node.js, Express 5, TypeScript, Prisma ORM 7 and PostgreSQL**.

It provides the server-side functionality for a food-ordering website and restaurant operations dashboard.

The backend is responsible for:

- Customer registration and login.
- Admin and Staff email OTP login verification.
- JWT-based authentication using HTTP-only cookies.
- Role-based access control.
- Password recovery and password changes.
- Food category and product management.
- Product image uploads to Cloudinary.
- Customer and guest order creation.
- Server-side product-price calculation.
- Coupon validation and redemption.
- Order status management and public order tracking.
- bKash payment initiation and verification.
- Cash on Delivery payment tracking.
- Pre-order event creation and reservation capacity management.
- Customer food requests (called `wishlists` in the codebase).
- Customer profile and delivery-address management.
- Restaurant contact information and weekly opening hours.
- Editable website information pages.
- Sales, order-status and popular-product reports.

The backend is a separate application from the Next.js frontend. The frontend sends HTTP requests to the API; the backend validates those requests, checks permissions, executes business logic and reads or writes PostgreSQL records through Prisma.

### API base path

```text
/api/v1
```

Example local API origin:

```text
http://localhost:5000
```

Example endpoint:

```text
http://localhost:5000/api/v1/products
```

### Health-check route

The application also exposes a root health-check route outside the versioned API prefix:

```http
GET /
```

Response:

```json
{
  "success": true,
  "message": "API is running"
}
```

---

## 2. API Inventory at a Glance

The route files contain **74 active API route registrations** across 12 modules. The root health-check endpoint makes 75 registered HTTP endpoints when it is included.

| Module | Active endpoints | Main responsibility |
|---|---:|---|
| Authentication | 8 | Registration, login, OTP, password recovery, session |
| Users | 7 | User administration and customer profile |
| Categories | 6 | Food category CRUD and image management |
| Products | 10 | Food catalogue, product CRUD and availability |
| Orders | 9 | Order creation, tracking and operations |
| Payments | 5 | bKash, payment history and COD status |
| Coupons | 7 | Coupon creation, validation and redemption |
| Wishlists / Food Requests | 6 | Customer food requests and admin review |
| Restaurant Settings | 2 | Restaurant information and opening hours |
| Pre-order Events | 10 | Event setup, reservations and capacity |
| Reports | 1 | Sales and operational reports |
| Content Pages | 3 | Public information pages and admin editing |
| **Total module endpoints** | **74** | **12 modules** |
| Root health check | 1 | API availability |
| **Total including health check** | **75** | |

The count is based on active `router.get`, `router.post`, `router.put`, `router.patch` and `router.delete` registrations in the supplied route files. Commented-out legacy route examples are not counted.

**Important:** An endpoint being present in source code does not prove that it has been successfully tested against a production database, email provider, Cloudinary account or bKash merchant account. Use the testing checklist before release.

---

## 3. Technology Stack

| Technology | Version in `package.json` | Purpose |
|---|---|---|
| Node.js | 24.15.0 was recorded in the original project README | JavaScript runtime |
| TypeScript | `7.0.2` | Static typing and compilation |
| Express | `5.3.0` | REST API and middleware |
| Prisma ORM | `7.10.1` | Database access and migrations |
| PostgreSQL | Configured through `DATABASE_URL` | Relational database |
| `@prisma/adapter-pg` | `7.10.1` | PostgreSQL adapter for Prisma |
| `pg` | `8.23.1` | PostgreSQL driver |
| Zod | `4.6.7` | Request validation |
| `jsonwebtoken` | `9.0.3` | JWT access and refresh tokens |
| `bcryptjs` | `3.0.3` | Password hashing and comparison |
| `cookie-parser` | `1.4.7` | Reading authentication cookies |
| `cors` | `2.8.6` | Cross-origin requests |
| `multer` | `2.5.0` | Multipart image uploads |
| Cloudinary | `^2.11.0` | Remote image storage |
| Nodemailer | `^10.6.1` | Email delivery |
| EJS | `^7.0.2` | HTML email templates |
| `node-cron` | `^4.6.0` | Scheduled expired-OTP cleanup |
| `dotenv` | `18.0.9` | Environment configuration |
| `http-status-codes` | `2.3.0` | HTTP status constants |
| `tsx` | `4.23.15` | TypeScript development runner |

### Module system and TypeScript

- Package module type: ES Modules (`"type": "module"`).
- TypeScript target: ES2022.
- Module resolution: NodeNext.
- Source directory: `src/`.
- Compiled output directory: `dist/`.
- TypeScript strict mode is enabled.

The package does not declare an `engines` field. Use the Node.js version used by the project environment or a compatible current Node.js release; Node.js `24.15.0` is recorded in the original README.

---

## 4. Features and Business Modules

### 4.1 Authentication

- Customer registration.
- Email/password login.
- Email OTP verification for Admin and Staff login.
- Forgot-password OTP.
- Password reset.
- Current-user lookup.
- Logout.
- Access-token refresh.

### 4.2 User management

- Admin user listing with pagination, search and role filtering.
- Admin user detail lookup.
- Admin updates to name, phone, email and role.
- Admin account activation/deactivation.
- Authenticated user profile update.
- Delivery-address profile update.
- Change-password operation.

### 4.3 Category management

- Public active-category listing.
- Public category detail.
- Admin category listing, including inactive categories.
- Admin create, update and delete.
- Optional category image upload.
- Unique category name and slug checks.
- Category deletion is blocked while products are associated with it.

### 4.4 Product management

- Public product listing.
- Search by product name, slug or description.
- Category and price filtering.
- Pagination and sorting.
- Featured-product listing.
- Products-by-category listing.
- Admin and Staff product listing, including hidden/unavailable items.
- Admin product creation, editing and deletion.
- Admin and Staff availability control.
- Admin featured-product control.
- Required product image on creation.
- Product image replacement and Cloudinary cleanup.

### 4.5 Order management

- Customer and guest checkout.
- Server-side product and price validation.
- Order item snapshot storage.
- Coupon redemption during order creation.
- COD and bKash payment selection.
- Admin/Staff order list and details.
- Customer order history and detail.
- Public order tracking using order number and phone.
- Order status transition checks.
- Customer/Admin cancellation rules.
- Staff deletion restriction.
- Pre-order capacity release when a pre-order is cancelled.

### 4.6 Payment management

- bKash checkout initiation.
- bKash payment execution and status query.
- Provider-side payment verification.
- Payment amount, currency, intent and invoice checks.
- Guest payment access using a guest token.
- Admin payment list and filters.
- COD payment status update after delivery or cancellation.

### 4.7 Coupon management

- Percentage, fixed-amount and free-delivery coupon types.
- Coupon activation and deactivation.
- Start and expiry date checks.
- Minimum order amount.
- Maximum discount cap for percentage coupons.
- Total usage limit.
- Per-customer usage limit.
- Pre-checkout validation.
- Atomic redemption during order creation.

### 4.8 Food requests

The module is named `wishlist` in the source code. Its business purpose is a customer request for food that is not currently available in the catalogue.

- Guest food request submission.
- Customer food request submission.
- Customer's own request history.
- Admin request listing, search and status filter.
- Admin request detail.
- Admin approval/rejection and note.
- Admin deletion.

### 4.9 Restaurant settings

- Restaurant name and tagline.
- Description.
- Logo.
- Phone and WhatsApp number.
- Support and general email.
- Address and delivery-area text.
- Google Maps and Facebook links.
- Timezone returned by the API.
- Seven-day opening-hours schedule.
- Admin settings update.

### 4.10 Pre-order events

- Admin event creation and editing.
- Event linked to a product.
- Booking opening and closing time.
- Cooking date.
- Maximum and reserved quantity.
- Included-item list.
- Event activation, pause, cancellation and completion.
- Public active-event list and detail.
- Guest and customer reservation.
- Customer reservation history.
- Admin/Staff event reservation list.
- Transactional capacity check to prevent overbooking.

### 4.11 Reports

- Total orders in a selected date range.
- Total successful payment amount.
- Paid order and transaction counts.
- Completed order count.
- Completion rate.
- Daily sales.
- Order-status distribution.
- Top five popular products.
- Reporting timezone: `Asia/Dhaka`.

### 4.12 Editable content pages

The `content-page` module provides structured content for:

- About Us (`about`)
- Terms & Conditions (`terms`)
- Refund & Cancellation (`refund-policy`)
- Privacy Policy (`privacy-policy`)

The backend stores page sections as JSON. Public users can read published pages. Admins can retrieve and update page content.

---

## 5. Roles and Permissions

The database defines three user roles.

| Role | Description | Main permissions |
|---|---|---|
| `ADMIN` | Full management role | Manage users, roles, categories, products, orders, payments, coupons, food requests, restaurant settings, pre-order events, reports and content pages. |
| `STAFF` | Restaurant operations role | View and process orders, manage product availability, view pre-order reservations and access staff-allowed order/payment details. |
| `CUSTOMER` | Registered customer role | Manage own profile, create orders, view own orders, cancel eligible own orders, create/view own food requests and make/view pre-order reservations. |
| Guest | No registered account | Public catalogue, guest order, public order tracking, guest food request, guest pre-order reservation and guest payment flow using the issued guest token. |

### Permission matrix

| Feature | Guest | Customer | Staff | Admin |
|---|---:|---:|---:|---:|
| Browse active categories/products | Yes | Yes | Yes | Yes |
| Register customer account | Yes | — | — | — |
| Create regular order | Yes | Yes | No | No |
| View public order tracking | Yes, with order number + phone | Yes, with order number + phone | Yes | Yes |
| View all orders | No | No | Yes | Yes |
| View own orders | No | Yes | No | No |
| Update order status | No | No | Yes | Yes |
| Cancel order | No | Own eligible order | Can set `CANCELLED` through the status endpoint (the separate cancel endpoint and current Staff UI do not offer it) | Yes |
| Delete order | No | No | Cancelled orders only | Yes |
| Manage product availability | No | No | Yes | Yes |
| Create/edit/delete products | No | No | No | Yes |
| Create/edit/delete categories | No | No | No | Yes |
| Manage coupons | No | No | No | Yes |
| Submit food request | Yes | Yes | No | No |
| View own food requests | No | Yes | No | No |
| Manage all food requests | No | No | No | Yes |
| Create pre-order reservation | Yes | Yes | No | No |
| Manage pre-order events | No | No | No | Yes |
| View event reservations | No | No | Yes | Yes |
| Update restaurant settings | No | No | No | Yes |
| Edit website content pages | No | No | No | Yes |
| View sales reports | No | No | No | Yes |
| Manage users and roles | No | No | No | Yes |

Frontend role guards improve navigation and user experience. The backend `Auth()` middleware is the actual permission boundary and must remain enabled on protected routes.

---

## 6. Application Architecture

### 6.1 Request lifecycle

```text
Client / Next.js Frontend
          |
          v
      Express App
          |
          v
 CORS / JSON / URL-encoded /
     Cookie Parser
          |
          v
    API Router (/api/v1)
          |
          v
 Authentication Middleware
       (when required)
          |
          v
    Zod Validation
       (when used)
          |
          v
       Controller
          |
          v
        Service
          |
          +--------------------+
          |                    |
          v                    v
     Prisma Client       External Services
          |              - Cloudinary
          v              - bKash
      PostgreSQL         - Gmail SMTP
          |
          v
    API Response
          |
          v
 Client / Next.js Frontend

Unmatched route -> notFound middleware
Unhandled error -> globalErrorHandler
```

### 6.2 Architectural responsibilities

| Layer | Directory/file | Responsibility |
|---|---|---|
| Application bootstrap | `src/app.ts` | Express setup, global middleware and API route mounting. |
| Server bootstrap | `src/server.ts`, `src/index.ts` | Database connection, OTP cleanup startup and HTTP listener. |
| Configuration | `src/config/index.ts` | Reads environment variables. |
| Routes | `src/modules/*/*.route.ts` | Declares endpoint paths, methods and middleware. |
| Controllers | `src/modules/*/*.controller.ts` | Reads request data, calls services and returns API responses. |
| Services | `src/modules/*/*.service.ts` | Business logic and database operations. |
| Validation | `src/modules/*/*.validation.ts` | Zod request-body and query validation. |
| Interfaces | `src/modules/*/*.interface.ts` | TypeScript contracts for service inputs and queries. |
| Middleware | `src/middleware/` | Authentication, optional authentication, uploads, validation and errors. |
| Database client | `src/lib/prisma.ts` | Prisma Client with PostgreSQL adapter. |
| External integrations | `src/lib/` and `src/utils/` | bKash, Cloudinary and Nodemailer integration. |
| Templates | `src/templates/` | EJS email templates. |
| Shared utilities | `src/utils/` | JWT, password, OTP, money, errors and response helpers. |

### 6.3 Module design pattern

Most modules follow the same structure:

```text
src/modules/<module>/
├── <module>.route.ts
├── <module>.controller.ts
├── <module>.service.ts
├── <module>.validation.ts
└── <module>.interface.ts
```

Typical request flow:

1. The route matches the incoming HTTP request.
2. `Auth()` or `OptionalAuth` checks the current user when required.
3. `validateRequest()` validates the request body where the route uses it.
4. The controller calls a service function.
5. The service applies business rules and uses Prisma.
6. The controller sends a standard success response.
7. Errors are passed to the global error handler.

Not every route uses every layer. For example, some GET routes validate query parameters directly inside the controller rather than through `validateRequest()`.

---

## 7. Folder Structure

```text
backend/
├── prisma/
│   ├── migrations/
│   │   ├── 20261106124922_init/
│   │   ├── 20261112093826_add_bkash_payment_fields/
│   │   ├── 20261119075136_add_guest_token/
│   │   ├── 20261124190258_add_user_profile_and_wishlist/
│   │   ├── 20261124211545_add_wishlist_customer_address/
│   │   ├── 20261125194900/
│   │   ├── 20261127162955_create_otp_verification/
│   │   ├── 20261201195814_add_restaurant_emails/
│   │   ├── 20261202132842_add_pre_order_event/
│   │   ├── 20261209182139/
│   │   └── migration_lock.toml
│   └── tables/
│       ├── schema.prisma
│       ├── user.prisma
│       ├── user-profile.prisma
│       ├── category.prisma
│       ├── product.prisma
│       ├── order.prisma
│       ├── order-item.prisma
│       ├── payment.prisma
│       ├── coupon.prisma
│       ├── OtpVerification.prisma
│       ├── wishlist.prisma
│       ├── restaurant-setting.prisma
│       ├── restaurant-hour.prisma
│       ├── pre-order-event.prisma
│       └── content-page.prisma
├── src/
│   ├── config/
│   │   └── index.ts
│   ├── generated/
│   │   └── prisma/                 # Generated Prisma Client
│   ├── lib/
│   │   ├── bkash.ts
│   │   ├── cloudinary.ts
│   │   ├── nodemailer.ts
│   │   └── prisma.ts
│   ├── middleware/
│   │   ├── Auth.ts
│   │   ├── OptionalAuth.ts
│   │   ├── global-error-handler.ts
│   │   ├── index.d.ts
│   │   ├── not-found.ts
│   │   ├── upload.ts
│   │   └── validateRequest.ts
│   ├── modules/
│   │   ├── auth/
│   │   ├── category/
│   │   ├── content-page/
│   │   ├── coupon/
│   │   ├── order/
│   │   ├── payment/
│   │   ├── pre-order/
│   │   ├── product/
│   │   ├── report/
│   │   ├── restaurant-setting/
│   │   ├── user/
│   │   └── wishlist/
│   ├── templates/
│   │   ├── otp-verification.ejs
│   │   ├── password-reset-otp.ejs
│   │   └── welcome-email.ejs
│   ├── utils/
│   │   ├── AppError.ts
│   │   ├── apiResponse.ts
│   │   ├── catchAsync.ts
│   │   ├── cloudinary.ts
│   │   ├── money.ts
│   │   ├── otp.utils.ts
│   │   ├── otpCleanup.cron.ts
│   │   ├── password.ts
│   │   ├── sendEmail.ts
│   │   └── token.ts
│   ├── validations/
│   │   └── user.schema.ts
│   ├── app.ts
│   ├── index.ts
│   └── server.ts
├── .env
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── prisma.config.ts
├── tsconfig.json
└── README.md
```

### Folder details

| Folder | What it contains / does |
|---|---|
| `prisma/tables/` | Split Prisma schema files for database models and enums. |
| `prisma/migrations/` | Versioned SQL migrations used to create and evolve the PostgreSQL schema. |
| `src/generated/prisma/` | Generated Prisma Client code. Regenerate it after schema changes. |
| `src/modules/` | All business modules and their API layers. |
| `src/middleware/` | Authentication, optional authentication, validation, uploads and error handling. |
| `src/lib/` | Configured clients for Prisma, bKash, Cloudinary and Nodemailer. |
| `src/utils/` | Reusable helper functions for tokens, passwords, OTPs, email, money and API errors. |
| `src/templates/` | EJS templates for welcome, login OTP and password-reset emails. |
| `src/validations/` | Shared or legacy validation schemas. Most active validation is module-local. |
| `src/config/` | Environment-variable loading and configuration object. |

The supplied archive contains 91 non-generated files under `src/` and 113 source files when the generated Prisma Client is included.

---

## 8. API Conventions

### 8.1 Base URL

```text
http://localhost:5000/api/v1
```

All module endpoints below are shown relative to this base URL unless the root health-check route is specified.

### 8.2 HTTP methods

| Method | Typical use |
|---|---|
| `GET` | Read/list data. |
| `POST` | Create records or trigger an operation such as login/payment initiation. |
| `PATCH` | Partially update an existing record or status. |
| `PUT` | Save the complete validated restaurant settings/content-page payload. |
| `DELETE` | Delete a record where business rules allow it. |

### 8.3 Success response format

The shared `apiResponse()` helper returns:

```json
{
  "success": true,
  "message": "Request completed successfully",
  "data": {}
}
```

The `data` field contains the returned record, list, pagination object or operation result. The helper includes a `data` property even when the controller does not supply a value.

### 8.4 Error response format

The global error handler returns:

```json
{
  "success": false,
  "message": "A useful error message"
}
```

In development mode, it also includes a `stack` property. Stack traces are not included by this handler in production mode.

### 8.5 Common status codes

| HTTP status | Meaning in this application |
|---:|---|
| `200` | Successful read or update. |
| `201` | Record successfully created. |
| `400` | Invalid body/query, invalid business operation or failed validation. |
| `401` | Missing, invalid or expired authentication; or missing login where required. |
| `403` | Authenticated user does not have permission or account is disabled. |
| `404` | Route or requested record not found. |
| `409` | Duplicate value, conflicting state, capacity conflict or restricted deletion. |
| `502` | External provider operation failed, such as bKash or logo upload. |
| `500` | Unexpected server error. |

### 8.6 Request content types

Use:

```http
Content-Type: application/json
```

for normal JSON requests.

Use:

```http
Content-Type: multipart/form-data
```

for category/product/restaurant image uploads. The image field name is:

```text
image
```

For multipart requests, let the HTTP client generate the multipart boundary; do not manually set a boundary header.

### 8.7 Pagination response

Paginated services generally return a structure similar to:

```json
{
  "items": [],
  "pagination": {
    "totalItems": 0,
    "currentPage": 1,
    "totalPages": 0,
    "limit": 10
  }
}
```

The exact list property differs by module (`products`, `orders`, `users`, `payments`, `coupons`, `wishlists`).

---

## 9. Complete API Documentation

This section lists all 74 active module endpoints, their access requirements and their purpose.

### 9.1 Authentication module

**Base path:** `/auth`

Authentication is responsible for customer registration, login, OTP verification, password recovery and session management.

| # | Method | Endpoint | Access | Purpose |
|---:|---|---|---|---|
| 1 | `POST` | `/auth/register` | Public | Creates a new Customer account. |
| 2 | `POST` | `/auth/login` | Public | Checks email/password; Admin and Staff receive an OTP challenge. |
| 3 | `POST` | `/auth/verify-login-otp` | Public | Verifies the Admin/Staff login OTP and issues tokens. |
| 4 | `POST` | `/auth/forgot-password` | Public | Requests a password-reset OTP by email. |
| 5 | `POST` | `/auth/reset-password` | Public | Verifies the reset OTP and saves a new password. |
| 6 | `GET` | `/auth/me` | Authenticated user | Returns the current active user's information. |
| 7 | `POST` | `/auth/logout` | Public cookie operation | Clears access and refresh cookies. |
| 8 | `POST` | `/auth/refresh-token` | Refresh cookie | Issues a new access token from the refresh token. |

#### `POST /auth/register`

Creates a new account with the `CUSTOMER` role. The service checks duplicate email and phone, hashes the password, creates an associated empty `UserProfile`, sends a welcome email and issues access/refresh tokens.

Request body:

```json
{
  "name": "Customer Name",
  "phone": "+8801712345678",
  "email": "customer@example.com",
  "password": "StrongPassword123"
}
```

Validation:

- `name`: 2–80 characters.
- `phone`: optional; 8–15 digits, optional leading `+`.
- `email`: valid email address.
- `password`: 8–72 characters.

Response: `201 Created`. User information and token data are returned. Authentication cookies are also set.

#### `POST /auth/login`

Request body:

```json
{
  "email": "customer@example.com",
  "password": "StrongPassword123"
}
```

Behaviour:

- Finds the user by email.
- Rejects an unknown email or incorrect password.
- Rejects disabled accounts.
- Customer: issues tokens immediately.
- Admin/Staff: generates a 6-digit login OTP, emails it and returns `requiresOtp: true`.

For Admin/Staff, the response indicates that OTP verification is required; it does not yet establish the authenticated session.

#### `POST /auth/verify-login-otp`

Request body:

```json
{
  "email": "admin@example.com",
  "otp": "123456"
}
```

Validation:

- Valid email.
- Exactly six numeric OTP digits.

Only active Admin and Staff accounts can complete this login OTP flow. A valid, unexpired OTP is consumed and the server issues access/refresh tokens.

#### `POST /auth/forgot-password`

Request body:

```json
{
  "email": "customer@example.com"
}
```

The response intentionally uses a generic message so the API does not reveal whether an email address belongs to an account. If the account exists and is active, a five-minute OTP is generated and a reset email is attempted.

#### `POST /auth/reset-password`

Request body:

```json
{
  "email": "customer@example.com",
  "otp": "123456",
  "newPassword": "NewStrongPassword123"
}
```

The service checks the email/account, validates and consumes the `FORGOT_PASSWORD` OTP inside a database transaction, hashes the new password and updates the user record.

#### `GET /auth/me`

Requires a valid access token in the `accessToken` cookie or an Authorization header. Returns the current active user, including role and profile information.

#### `POST /auth/logout`

Clears the `accessToken` and `refreshToken` cookies using the configured cookie options.

#### `POST /auth/refresh-token`

Reads the `refreshToken` cookie. It verifies the refresh JWT and user account, then issues a new access token and updates the access cookie.

---

### 9.2 Users module

**Base path:** `/users`

This module provides Admin user management and authenticated self-service profile operations.

| # | Method | Endpoint | Access | Purpose |
|---:|---|---|---|---|
| 9 | `GET` | `/users` | Admin | Lists users with pagination, search and role filter. |
| 10 | `GET` | `/users/me` | Authenticated user | Gets the current user's profile. |
| 11 | `PATCH` | `/users/me` | Authenticated user | Updates own name, phone and delivery profile. |
| 12 | `PATCH` | `/users/me/change-password` | Authenticated user | Changes own password after current-password verification. |
| 13 | `GET` | `/users/:id` | Admin | Gets one user's detail. |
| 14 | `PATCH` | `/users/:id` | Admin | Updates a user's name, phone, email or role. |
| 15 | `PATCH` | `/users/:id/status` | Admin | Activates or deactivates a user account. |

#### `GET /users`

Query parameters:

| Parameter | Default | Description |
|---|---:|---|
| `page` | `1` | Page number; must be greater than zero. |
| `limit` | `10` | Records per page; maximum 100. |
| `search` | — | Searches name, phone and email. |
| `role` | — | `ADMIN`, `STAFF` or `CUSTOMER`. |

Returns users without exposing password hashes.

#### `GET /users/me`

Returns the authenticated user's account and profile.

#### `PATCH /users/me`

Request body fields are optional, but at least one field must be provided:

```json
{
  "name": "Updated Name",
  "phone": "+8801712345678",
  "deliveryAddress": "House 10, Road 5",
  "city": "Dhaka",
  "area": "Dhanmondi",
  "postalCode": "1209"
}
```

The profile information is saved through the `UserProfile` relation. Email and role are not accepted in this self-update schema.

#### `PATCH /users/me/change-password`

Request body:

```json
{
  "currentPassword": "OldPassword123",
  "newPassword": "NewPassword123",
  "confirmPassword": "NewPassword123"
}
```

The service:

1. Loads the current user.
2. Checks that the account is active.
3. Compares the current password hash.
4. Rejects a new password identical to the current password.
5. Hashes and saves the new password.

#### `GET /users/:id`

Admin-only detail lookup. Returns account information and associated profile data.

#### `PATCH /users/:id`

Request body may include one or more of:

```json
{
  "name": "Updated User",
  "phone": "+8801712345678",
  "email": "updated@example.com",
  "role": "STAFF"
}
```

The service checks duplicate phone/email values before updating. The role may be `ADMIN`, `STAFF` or `CUSTOMER`.

#### `PATCH /users/:id/status`

Request body:

```json
{
  "isActive": false
}
```

A disabled account cannot pass the normal authentication middleware.

---

### 9.3 Categories module

**Base path:** `/categories`

| # | Method | Endpoint | Access | Purpose |
|---:|---|---|---|---|
| 16 | `POST` | `/categories` | Admin | Creates a category; image is optional. |
| 17 | `GET` | `/categories` | Public | Lists active categories. |
| 18 | `GET` | `/categories/admin` | Admin | Lists all categories, including inactive ones. |
| 19 | `GET` | `/categories/:id` | Public | Gets one active category. |
| 20 | `PATCH` | `/categories/:id` | Admin | Updates category details, status or image. |
| 21 | `DELETE` | `/categories/:id` | Admin | Deletes a category if it has no products. |

#### `POST /categories`

Content type: `multipart/form-data`.

Fields:

- `name` — required, 2–80 characters.
- `slug` — optional; lowercase URL-safe slug.
- `description` — optional, maximum 500 characters.
- `image` — optional image file, maximum 5 MB.

If no slug is supplied, the service generates one from the category name. The name and slug must be unique.

#### `GET /categories`

Returns active categories ordered by creation date ascending. Inactive categories are not included.

#### `GET /categories/admin`

Admin-only list of all categories, ordered newest first. Includes inactive categories so the Admin can manage them.

#### `GET /categories/:id`

Returns one active category. Inactive or missing categories return `404`.

#### `PATCH /categories/:id`

Content type: `multipart/form-data` when an image is included; normal JSON is also suitable for a text-only update.

Accepted fields:

- `name`
- `slug`
- `description`
- `isActive`
- `image`

At least one field or image must be supplied. If a new image is uploaded, the old Cloudinary image is deleted after the database update succeeds.

#### `DELETE /categories/:id`

The service blocks deletion if the category still has associated products. Remove or reassign those products before deleting the category.

---

### 9.4 Products module

**Base path:** `/products`

| # | Method | Endpoint | Access | Purpose |
|---:|---|---|---|---|
| 22 | `POST` | `/products` | Admin | Creates a product; an image is required. |
| 23 | `GET` | `/products` | Public | Lists available products with filters, sorting and pagination. |
| 24 | `GET` | `/products/admin` | Admin, Staff | Lists products including unavailable/hidden products. |
| 25 | `GET` | `/products/featured` | Public | Lists available featured products. |
| 26 | `GET` | `/products/category/:categoryId` | Public | Lists products in one active category. |
| 27 | `PATCH` | `/products/:id` | Admin | Updates product fields and optionally replaces the image. |
| 28 | `GET` | `/products/:id` | Public | Gets one available product in an active category. |
| 29 | `PATCH` | `/products/:id/availability` | Admin, Staff | Changes product availability. |
| 30 | `PATCH` | `/products/:id/featured` | Admin | Changes featured status. |
| 31 | `DELETE` | `/products/:id` | Admin | Deletes a product when it is not referenced by orders. |

#### `POST /products`

Content type: `multipart/form-data`.

Fields:

- `categoryId` — required.
- `name` — required, 2–100 characters.
- `slug` — optional.
- `description` — optional, maximum 1,000 characters.
- `price` — required, positive decimal with up to two decimal places.
- `preparationTime` — optional positive integer.
- `image` — required image file, maximum 5 MB.

The selected category must exist and be active. A unique slug is generated from the product name if one is not supplied. The image is uploaded to Cloudinary under `food-ordering/products`.

#### `GET /products`

Query parameters:

| Parameter | Default | Description |
|---|---:|---|
| `page` | `1` | Page number. |
| `limit` | `10` | Page size; maximum 100. |
| `search` | — | Searches name, slug and description. |
| `categoryId` | — | Filters by category ID. |
| `minPrice` | — | Minimum product price; must be non-negative. |
| `maxPrice` | — | Maximum product price; must be non-negative. |
| `sortBy` | `createdAt` | `createdAt`, `price` or `name`. |
| `sortOrder` | `desc` | `asc` or `desc`. |

The minimum price cannot exceed the maximum price.

Public results include only products where `isAvailable = true` and the associated category is active.

Example:

```http
GET /api/v1/products?page=1&limit=12&search=burger&minPrice=100&maxPrice=500&sortBy=price&sortOrder=asc
```

#### `GET /products/admin`

Uses the same query parameters as the public product list, but the Admin/Staff view includes unavailable products and products in inactive categories.

#### `GET /products/featured`

Returns products where:

- `isFeatured = true`
- `isAvailable = true`
- The associated category is active.

The list is ordered newest first.

#### `GET /products/category/:categoryId`

Uses pagination, search, price filters and sorting, but category ID comes from the route parameter. The category must be active.

#### `PATCH /products/:id`

Admin-only product update. Supports the same editable product fields as creation, except the image is optional. At least one field or image must be provided.

#### `GET /products/:id`

Returns only an available product whose category is active. Otherwise returns `404`.

#### `PATCH /products/:id/availability`

Request body:

```json
{
  "isAvailable": false
}
```

Admin and Staff can use this operation. It is intended for kitchen/stock availability control.

#### `PATCH /products/:id/featured`

Request body:

```json
{
  "isFeatured": true
}
```

Admin-only homepage featured-product control.

#### `DELETE /products/:id`

The service blocks deletion if the product is associated with order items. The database also restricts deletion when a pre-order event references the product. Remove or resolve those references before deletion.

---

### 9.5 Orders module

**Base path:** `/orders`

| # | Method | Endpoint | Access | Purpose |
|---:|---|---|---|---|
| 32 | `POST` | `/orders` | Guest, Customer | Creates a regular order. |
| 33 | `GET` | `/orders` | Admin, Staff | Lists orders with search, status filter and pagination. |
| 34 | `GET` | `/orders/my-orders` | Customer | Lists the authenticated customer's orders. |
| 35 | `GET` | `/orders/my-orders/:id` | Customer | Gets one of the authenticated customer's orders. |
| 36 | `GET` | `/orders/track/:orderNumber` | Public + phone query | Tracks an order using its order number and phone number. |
| 37 | `PATCH` | `/orders/:id/status` | Admin, Staff | Changes order status subject to transition and payment rules. |
| 38 | `PATCH` | `/orders/:id/cancel` | Admin, owning Customer | Cancels an eligible order. |
| 39 | `GET` | `/orders/:id` | Admin, Staff | Gets full order details. |
| 40 | `DELETE` | `/orders/:id` | Admin, Staff | Deletes an order under role and status restrictions. |

#### `POST /orders`

Supports guest checkout and authenticated customer checkout.

Request body:

```json
{
  "customerName": "Customer Name",
  "customerPhone": "+8801712345678",
  "deliveryAddress": "House 10, Road 5, Dhanmondi, Dhaka",
  "orderNote": "Please call before delivery",
  "couponCode": "WELCOME10",
  "paymentMethod": "CASH_ON_DELIVERY",
  "items": [
    {
      "productId": "PRODUCT_ID_1",
      "quantity": 2
    },
    {
      "productId": "PRODUCT_ID_2",
      "quantity": 1
    }
  ]
}
```

Validation rules:

- Customer name: 2–80 characters.
- Phone: 8–15 digits, optional leading `+`.
- Delivery address: 8–500 characters.
- Order note: optional, maximum 500 characters.
- Coupon code: optional, maximum 50 characters; normalized to uppercase.
- Payment method: `CASH_ON_DELIVERY` or `BKASH`.
- Items: 1–50 line items.
- Each product quantity: integer, 1–99.
- Duplicate product IDs are merged by the pricing service; combined quantity for one product cannot exceed 99.

Important business behaviour:

1. The backend reloads product prices from PostgreSQL.
2. Unavailable products and products in inactive categories are rejected.
3. Client-supplied prices are not accepted as order totals.
4. The backend calculates each item subtotal and the order subtotal.
5. If a coupon is supplied, the coupon is evaluated and redeemed in the same transaction.
6. A payment record is created with `PENDING` status.
7. Guest checkout receives a one-time guest token; only its SHA-256 hash is stored in the order record.
8. The raw guest token is returned in the order response so the guest can continue payment operations.

The order number is generated with an `ORD-` prefix.

#### `GET /orders`

Admin/Staff query parameters:

| Parameter | Default | Description |
|---|---:|---|
| `page` | `1` | Page number. |
| `limit` | `10` | Page size; maximum 100. |
| `search` | — | Searches order number, customer name and phone. |
| `orderStatus` | — | One of the `OrderStatus` enum values. |

Returns order summaries, item count and payment summaries with pagination.

#### `GET /orders/my-orders`

Customer query parameters:

- `page` — default 1.
- `limit` — default 10, maximum 100.
- `orderStatus` — optional order-status filter.

Only records belonging to the authenticated user are returned.

#### `GET /orders/my-orders/:id`

Returns full detail for one order belonging to the authenticated customer. A customer cannot retrieve another user's order by changing the ID.

#### `GET /orders/track/:orderNumber`

Query parameter:

```text
phone
```

Example:

```http
GET /api/v1/orders/track/ORD-ABC123?phone=%2B8801712345678
```

The phone number is required. The service compares it with the phone saved on the order. If the order number is unknown or the phone does not match, the API returns the same not-found message. The response masks part of the customer's phone number.

#### `PATCH /orders/:id/status`

Request body:

```json
{
  "orderStatus": "CONFIRMED"
}
```

Allowed order transitions are enforced by the service:

| Current status | Allowed next status |
|---|---|
| `PENDING` | `CONFIRMED`, `CANCELLED` |
| `CONFIRMED` | `PREPARING`, `CANCELLED` |
| `PREPARING` | `READY`, `CANCELLED` |
| `READY` | `OUT_FOR_DELIVERY`, `CANCELLED` |
| `OUT_FOR_DELIVERY` | `DELIVERED` |
| `DELIVERED` | No further transition |
| `CANCELLED` | No further transition |

The service also checks payment status before allowing confirmation, delivery or cancellation. If all bKash attempts failed, the system can create a COD payment attempt so the order can be collected on delivery.

When an order is cancelled, pending payment attempts are marked failed and pre-order reserved capacity is released where applicable.

When an order is delivered, eligible pending COD payments are marked paid. A pending bKash payment requires Admin handling under the service's payment rules.

#### `PATCH /orders/:id/cancel`

No request body is required.

Permissions and restrictions:

- Admin can cancel orders in `PENDING`, `CONFIRMED`, `PREPARING` or `READY`.
- Customer can cancel only their own order in `PENDING` or `CONFIRMED`.
- Customer cancellation of a pre-order must occur before the event booking deadline.
- A paid order cannot be cancelled until its refund has been processed.
- An active online payment attempt must be resolved before cancellation.

#### `GET /orders/:id`

Admin/Staff full order detail, including order items, payment information and coupon information.

#### `DELETE /orders/:id`

- Admin can delete an order.
- Staff can delete only an order whose status is `CANCELLED`.
- A pre-order must be cancelled before it can be deleted.
- Related payment records are deleted in the transaction; order items are configured to cascade on order deletion.

---

### 9.6 Payments module

**Base path:** `/payments`

| # | Method | Endpoint | Access | Purpose |
|---:|---|---|---|---|
| 41 | `POST` | `/payments/initiate/:orderId` | Guest/Customer; Admin/Staff are not needed for normal initiation | Starts bKash checkout or returns COD selection. |
| 42 | `POST` | `/payments/verify` | Guest/Customer with ownership proof | Verifies the bKash callback/payment with the provider. |
| 43 | `GET` | `/payments/order/:orderId` | Order owner, Guest token, Admin or Staff | Retrieves payment records for an order. |
| 44 | `GET` | `/payments` | Admin | Lists payments with filters and pagination. |
| 45 | `PATCH` | `/payments/:id/status` | Admin | Updates eligible COD payment status. |

#### Guest payment access

Guest payment operations use this header:

```http
x-guest-token: <guest-token-returned-by-order-creation>
```

For registered customers, the backend checks the authenticated user ID against the order owner. Admin/Staff can view order payments through the order-payment endpoint.

#### `POST /payments/initiate/:orderId`

No request body is required.

The service:

1. Locks the order row during the payment operation.
2. Loads the latest payment attempt.
3. Checks order ownership or guest-token proof.
4. Rejects cancelled orders.
5. Returns immediately for Cash on Delivery.
6. For bKash, checks the payment/order state.
7. Reuses an existing active checkout URL when possible.
8. Otherwise requests a new bKash checkout URL and stores the provider payment ID.

Possible response data:

```json
{
  "paymentMethod": "BKASH",
  "paymentStatus": "PENDING",
  "requiresOnlinePayment": true,
  "checkoutUrl": "https://..."
}
```

For COD, `requiresOnlinePayment` is `false` and `checkoutUrl` is `null`.

#### `POST /payments/verify`

Request body:

```json
{
  "paymentID": "BKASH_PAYMENT_ID",
  "status": "success"
}
```

Allowed callback statuses:

- `success`
- `failure`
- `cancel`

The endpoint is not allowed to trust the browser callback alone. It queries or executes the payment with bKash and checks:

- Returned provider payment ID matches the requested payment ID.
- Provider transaction status is `Completed`.
- Provider status code is successful.
- Amount equals the stored order payment amount.
- Currency is `BDT`.
- Intent is `sale`.
- Merchant invoice number equals the stored order number.
- A transaction ID is present.
- No other payment attempt for the same order is already paid.

A confirmed successful bKash payment is marked `PAID`, gets a `paidAt` timestamp and changes a pending order to `CONFIRMED`.

Provider-confirmed failed, cancelled or expired payments are marked `FAILED`. Uncertain provider responses remain `PENDING`.

#### `GET /payments/order/:orderId`

Returns the order number, order status and payment attempts for that order. Access is checked against the customer account or guest token. Admin and Staff are allowed by the payment access helper.

#### `GET /payments`

Admin query parameters:

| Parameter | Default | Description |
|---|---:|---|
| `page` | `1` | Page number. |
| `limit` | `10` | Page size; maximum 100. |
| `search` | — | Searches transaction ID, order number and customer name. |
| `paymentMethod` | — | `BKASH` or `CASH_ON_DELIVERY`. |
| `paymentStatus` | — | `PENDING`, `PAID`, `FAILED` or `REFUNDED`. |

#### `PATCH /payments/:id/status`

Request body:

```json
{
  "paymentStatus": "PAID"
}
```

This endpoint is for Cash on Delivery payments only.

- A COD payment can be marked `PAID` only after the order is `DELIVERED`.
- A COD payment can be marked `FAILED` only after the order is `CANCELLED`.
- Online payments must be verified by the payment provider.
- The service does not implement a general refund operation.

---

### 9.7 Coupons module

**Base path:** `/coupons`

| # | Method | Endpoint | Access | Purpose |
|---:|---|---|---|---|
| 46 | `POST` | `/coupons/validate` | Guest/Customer | Validates a coupon against submitted cart items. |
| 47 | `GET` | `/coupons` | Admin | Lists coupons with pagination and filters. |
| 48 | `GET` | `/coupons/:id` | Admin | Gets one coupon. |
| 49 | `POST` | `/coupons` | Admin | Creates a coupon. |
| 50 | `PATCH` | `/coupons/:id` | Admin | Updates coupon configuration. |
| 51 | `PATCH` | `/coupons/:id/status` | Admin | Activates or deactivates a coupon. |
| 52 | `DELETE` | `/coupons/:id` | Admin | Deletes an unused coupon. |

#### `POST /coupons/validate`

Request body:

```json
{
  "code": "WELCOME10",
  "items": [
    {
      "productId": "PRODUCT_ID_1",
      "quantity": 2
    }
  ]
}
```

The service recalculates the cart using current database product prices and checks:

- Coupon exists and is active.
- Current time is within the start and expiry dates.
- Minimum order amount is met.
- Total usage limit is not exceeded.
- Per-user limit is not exceeded.
- A user must sign in if the coupon has a per-user limit.

Returns a pricing preview with subtotal, discount, delivery charge and total amount. It does not redeem/increment the coupon usage counter; redemption occurs during order creation.

#### `GET /coupons`

Query parameters:

- `page` — default 1.
- `limit` — default 10, maximum 100.
- `search` — searches coupon code and description.
- `discountType` — `PERCENTAGE`, `FIXED` or `FREE_DELIVERY`.
- `isActive` — `true` or `false`.

#### `POST /coupons`

Request body:

```json
{
  "code": "WELCOME10",
  "description": "Welcome discount",
  "discountType": "PERCENTAGE",
  "discountValue": "10",
  "minOrderAmount": "200",
  "maxDiscountAmount": "100",
  "usageLimit": 100,
  "perUserLimit": 1,
  "startDate": "2026-12-01T00:00:00.000Z",
  "expiryDate": "2027-01-01T00:00:00.000Z",
  "isActive": true
}
```

Business rules:

- `expiryDate` must be after `startDate`.
- Percentage discount cannot exceed 100.
- Fixed and percentage discounts must be greater than zero.
- `FREE_DELIVERY` requires `discountValue` equal to zero.
- A maximum discount cap is allowed only for a percentage coupon and must be positive.
- Usage limit cannot be below the number of uses already recorded.

#### `PATCH /coupons/:id`

Accepts a partial coupon configuration. At least one field must be supplied. The service locks the coupon row while validating and saving the update.

#### `PATCH /coupons/:id/status`

Request body:

```json
{
  "isActive": false
}
```

#### `DELETE /coupons/:id`

A coupon can be deleted only when it has never been used and is not linked to any order. If it has been used, deactivate it instead.

---

### 9.8 Wishlists / Food Requests module

**Base path:** `/wishlists`

In this application, a wishlist record is a request for a food item the customer wants the restaurant to prepare. It is not a conventional saved-products wishlist.

| # | Method | Endpoint | Access | Purpose |
|---:|---|---|---|---|
| 53 | `POST` | `/wishlists` | Guest/Customer | Submits a food request. |
| 54 | `GET` | `/wishlists` | Admin | Lists all food requests with filters. |
| 55 | `GET` | `/wishlists/my-wishlists` | Customer | Lists the current customer's food requests. |
| 56 | `GET` | `/wishlists/:id` | Admin | Gets a request and associated customer profile address. |
| 57 | `PATCH` | `/wishlists/:id/status` | Admin | Updates request status and admin note. |
| 58 | `DELETE` | `/wishlists/:id` | Admin | Deletes a food request. |

#### `POST /wishlists`

Request body:

```json
{
  "foodName": "Special Beef Burger",
  "foodDescription": "A burger with a specific sauce and toppings.",
  "expectedTime": "2027-01-15T12:00:00.000Z",
  "customerName": "Customer Name",
  "customerPhone": "+8801712345678",
  "customerEmail": "customer@example.com",
  "customerAddress": "House 10, Road 5, Dhaka"
}
```

Validation:

- Food name: 2–100 characters.
- Food description: 5–1,000 characters.
- Expected time: valid future ISO date-time.
- Customer name, phone, email and address are optional in the Zod schema.

Additional service rules:

- For a logged-in user, the service requires an active `CUSTOMER` account and uses the account's name, phone, email and saved profile address.
- For a guest, customer name, phone and address are required by the service even though those fields are optional in the schema.
- Guest submissions are stored with `userId = null`.

#### `GET /wishlists`

Admin query parameters:

- `page` — default 1.
- `limit` — default 10, maximum 100.
- `search` — searches food name, customer name, phone and email.
- `status` — `PENDING`, `APPROVED` or `REJECTED`.

#### `GET /wishlists/my-wishlists`

Customer query parameters:

- `page`
- `limit`
- `search` — searches food name.
- `status`

Only the authenticated customer's own requests are returned.

#### `GET /wishlists/:id`

Admin-only detail lookup. Includes the current profile address when the request belongs to a registered customer.

#### `PATCH /wishlists/:id/status`

Request body:

```json
{
  "status": "APPROVED",
  "adminNote": "We can prepare this item next week."
}
```

Allowed status values:

- `PENDING`
- `APPROVED`
- `REJECTED`

Admin note is optional and limited to 500 characters.

#### `DELETE /wishlists/:id`

Admin-only deletion. Returns the deleted request ID.

---

### 9.9 Restaurant Settings module

**Base path:** `/restaurant-settings`

| # | Method | Endpoint | Access | Purpose |
|---:|---|---|---|---|
| 59 | `GET` | `/restaurant-settings` | Public | Returns restaurant details and weekly opening hours. |
| 60 | `PUT` | `/restaurant-settings` | Admin | Saves restaurant information, logo and weekly hours. |

#### `GET /restaurant-settings`

Returns the public restaurant settings, including:

- Name, tagline and description.
- Logo URL.
- Phone and WhatsApp number.
- Support email and general email.
- Address and delivery area.
- Google Maps and Facebook links.
- Timezone.
- Seven opening-hours records.

The service reads the fixed settings record with ID `default`. If that record has not yet been created, the current service can return `null`.

#### `PUT /restaurant-settings`

Admin-only. Accepts `multipart/form-data` when a new logo is uploaded.

Text fields:

- `name` — required, 2–100 characters.
- `tagline` — optional, maximum 120 characters.
- `description` — optional, maximum 600 characters.
- `phone` — optional international phone with country code.
- `whatsappNumber` — optional international phone with country code.
- `supportEmail` — optional valid email.
- `email` — optional valid email.
- `address` — optional, maximum 300 characters.
- `deliveryArea` — optional, maximum 250 characters.
- `googleMapsUrl` — optional HTTPS URL.
- `facebookUrl` — optional HTTPS URL.
- `hours` — seven-day schedule.
- `image` — optional logo image, PNG/JPG/WebP only.

Opening-hours example:

```json
[
  {
    "dayOfWeek": 0,
    "isClosed": false,
    "opensAt": "09:00",
    "closesAt": "22:00"
  },
  {
    "dayOfWeek": 1,
    "isClosed": false,
    "opensAt": "09:00",
    "closesAt": "22:00"
  },
  {
    "dayOfWeek": 2,
    "isClosed": false,
    "opensAt": "09:00",
    "closesAt": "22:00"
  },
  {
    "dayOfWeek": 3,
    "isClosed": false,
    "opensAt": "09:00",
    "closesAt": "22:00"
  },
  {
    "dayOfWeek": 4,
    "isClosed": false,
    "opensAt": "09:00",
    "closesAt": "22:00"
  },
  {
    "dayOfWeek": 5,
    "isClosed": false,
    "opensAt": "09:00",
    "closesAt": "22:00"
  },
  {
    "dayOfWeek": 6,
    "isClosed": true,
    "opensAt": null,
    "closesAt": null
  }
]
```

`dayOfWeek` uses JavaScript weekday numbering: Sunday `0` through Saturday `6`.

The service replaces the seven stored hour rows in a database transaction. For a closed day, opening and closing times are saved as `null`.

**Multipart note:** When sending `hours` as a multipart field, serialize the array as a JSON string. The validation schema parses that string before validation.

---

### 9.10 Pre-order Events module

**Base path:** `/pre-orders`

| # | Method | Endpoint | Access | Purpose |
|---:|---|---|---|---|
| 61 | `POST` | `/pre-orders` | Admin | Creates a pre-order event in `DRAFT` status. |
| 62 | `GET` | `/pre-orders/admin` | Admin | Lists all events, including non-active events. |
| 63 | `GET` | `/pre-orders/my-reservations` | Customer | Lists the current customer's reservations. |
| 64 | `GET` | `/pre-orders/:id/reservations` | Admin, Staff | Lists orders/reservations for one event. |
| 65 | `POST` | `/pre-orders/:id/reserve` | Guest, Customer | Reserves event quantity and creates a pre-order order. |
| 66 | `GET` | `/pre-orders` | Public | Lists active pre-order events. |
| 67 | `GET` | `/pre-orders/:id` | Public | Gets one active event. |
| 68 | `PATCH` | `/pre-orders/:id` | Admin | Updates event information. |
| 69 | `PATCH` | `/pre-orders/:id/status` | Admin | Changes event status. |
| 70 | `DELETE` | `/pre-orders/:id` | Admin | Deletes an event with no associated orders. |

#### `POST /pre-orders`

Request body:

```json
{
  "productId": "PRODUCT_ID",
  "title": "Weekend Family Meal",
  "description": "A family meal available for advance booking.",
  "price": "1200.00",
  "servesCount": 4,
  "includedItems": [
    "Main dish",
    "Rice",
    "Salad",
    "Dessert"
  ],
  "bookingOpensAt": "2027-01-01T00:00:00.000Z",
  "bookingClosesAt": "2027-01-10T23:59:00.000Z",
  "cookingDate": "2027-01-15T10:00:00.000Z",
  "maxQuantity": 100
}
```

Validation and business rules:

- Product ID is required and must refer to an available product in an active category.
- Title: 2–120 characters.
- Description: optional, maximum 1,000 characters.
- Price: positive decimal with up to two decimal places.
- Serves count: integer from 1 to 100.
- Included items: 1–20 entries, each 1–100 characters.
- Maximum quantity: integer from 1 to 10,000.
- Booking opening time must be before booking closing time.
- Booking closing time must be before cooking date.

New events always start as `DRAFT`.

#### `GET /pre-orders/admin`

Admin-only list of all events. Each event includes product details, available quantity and a calculated booking status.

#### `GET /pre-orders`

Public list of events whose stored status is `ACTIVE`. Each result includes:

- Event data.
- Related product details.
- `availableQuantity`.
- Calculated `bookingStatus`.

Calculated booking status can be:

- `UPCOMING`
- `OPEN`
- `CLOSED`
- `SOLD_OUT`

If the stored event status is not `ACTIVE`, the calculated status is the stored status such as `DRAFT`, `PAUSED`, `CANCELLED` or `COMPLETED`.

#### `GET /pre-orders/:id`

Returns one active event. Non-active events are treated as not found for public users.

#### `PATCH /pre-orders/:id`

Accepts partial event fields:

- `productId`
- `title`
- `description`
- `price`
- `servesCount`
- `includedItems`
- `bookingOpensAt`
- `bookingClosesAt`
- `cookingDate`
- `maxQuantity`

The service prevents the maximum quantity from being reduced below the already reserved quantity. It also prevents changing the linked product after reservations have been made.

#### `PATCH /pre-orders/:id/status`

Request body:

```json
{
  "status": "ACTIVE"
}
```

Allowed enum values:

- `DRAFT`
- `ACTIVE`
- `PAUSED`
- `CANCELLED`
- `COMPLETED`

An event cannot be activated if its booking closing time or cooking date has already passed.

#### `POST /pre-orders/:id/reserve`

Request body:

```json
{
  "customerName": "Customer Name",
  "customerPhone": "+8801712345678",
  "deliveryAddress": "House 10, Road 5, Dhaka",
  "quantity": 2,
  "orderNote": "Please call before delivery",
  "paymentMethod": "CASH_ON_DELIVERY"
}
```

The reservation endpoint accepts guest and Customer requests. Admin and Staff cannot create customer reservations.

The service:

1. Locks the event row.
2. Checks that the event exists and is active.
3. Checks that booking is open and not closed.
4. Checks product availability and active category.
5. Checks remaining capacity.
6. Calculates the event price multiplied by requested quantity.
7. Creates a `PRE_ORDER` order, order item and pending payment record.
8. Increments the event's reserved quantity inside the transaction.
9. Returns a guest token for guest reservations.

The pre-order number uses the `PRE-` prefix.

The reservation payment methods are `CASH_ON_DELIVERY` and `BKASH`.

#### `GET /pre-orders/my-reservations`

Customer-only. Returns the authenticated customer's pre-order orders, event information, order items and latest payment.

#### `GET /pre-orders/:id/reservations`

Admin/Staff-only. Returns all orders associated with the event, including order items and payments.

#### `DELETE /pre-orders/:id`

The event cannot be deleted if it has associated orders/reservations.

---

### 9.11 Reports module

**Base path:** `/reports`

| # | Method | Endpoint | Access | Purpose |
|---:|---|---|---|---|
| 71 | `GET` | `/reports/sales` | Admin | Returns sales and order analytics for a date range. |

#### `GET /reports/sales`

Required query parameters:

| Parameter | Format | Description |
|---|---|---|
| `startDate` | `YYYY-MM-DD` | First date in the report. |
| `endDate` | `YYYY-MM-DD` | Last date in the report. |

Example:

```http
GET /api/v1/reports/sales?startDate=2026-12-01&endDate=2026-12-11
```

Validation:

- Both dates must be valid calendar dates.
- End date cannot be earlier than start date.
- Maximum range is 366 calendar days.

The report uses `Asia/Dhaka` as its reporting timezone.

Returned report sections:

- `dateRange`
- `summary`
- `salesByDay`
- `orderStatus`
- `popularProducts`

The summary includes total successful payment amount, paid order count, paid transaction count, total orders, delivered/completed orders and completion rate.

**Date logic:** Orders are counted by order creation date. Sales are counted by payment completion (`paidAt`) date. Popular products are based on order items belonging to orders with a paid payment in the selected payment date range.

---

### 9.12 Content Pages module

**Base path:** `/content-pages`

| # | Method | Endpoint | Access | Purpose |
|---:|---|---|---|---|
| 72 | `GET` | `/content-pages/admin/:slug` | Admin | Retrieves one page for editing, including publishing status. |
| 73 | `PUT` | `/content-pages/admin/:slug` | Admin | Creates or updates the content page. |
| 74 | `GET` | `/content-pages/:slug` | Public | Retrieves a published page. |

#### `GET /content-pages/:slug`

Example:

```http
GET /api/v1/content-pages/about
```

Public users can read only pages where `isPublished = true`. Unpublished or missing pages return `404`.

The public response includes:

- `slug`
- `eyebrow`
- `title`
- `description`
- `sections`
- `updatedAt`

Publishing status is not exposed in the public response.

#### `GET /content-pages/admin/:slug`

Admin-only. Returns the page fields required by the editor, including `isPublished`, ID and timestamps. If the page has not been created, this endpoint returns `404`.

#### `PUT /content-pages/admin/:slug`

Request body:

```json
{
  "eyebrow": "Our Story",
  "title": "About Side Kitchen",
  "description": "Fresh food prepared with care.",
  "sections": [
    {
      "heading": "Our Mission",
      "body": "We prepare food for our customers with care.",
      "bullets": [
        "Fresh ingredients",
        "Consistent quality"
      ]
    }
  ],
  "isPublished": true
}
```

Validation:

- Eyebrow: 2–80 characters.
- Title: 2–120 characters.
- Description: maximum 500 characters.
- Sections: 1–20 sections.
- Section heading: 2–120 characters.
- Section body: maximum 5,000 characters.
- Bullets: maximum 20 per section; each 1–300 characters.
- `isPublished`: boolean.

The service uses Prisma `upsert`, so this endpoint can create a page if the slug does not yet exist, or update it if it already exists.

---

## 10. Authentication and Authorization

### 10.1 JWT token types

The token helper creates two JWT types:

| Token | Purpose | Secret |
|---|---|---|
| Access token | Authorizes protected API requests | `JWT_ACCESS_SECRET` |
| Refresh token | Issues a new access token | `JWT_REFRESH_SECRET` |

Both tokens include a `tokenType` claim:

```json
{
  "userId": "USER_ID",
  "name": "User Name",
  "email": "user@example.com",
  "role": "CUSTOMER",
  "tokenType": "access"
}
```

The actual payload contains the user information and token metadata required by the middleware.

### 10.2 Cookie configuration

The authentication controller sets:

| Cookie | HttpOnly | Path | Cookie max age in controller |
|---|---|---|---|
| `accessToken` | Yes | `/` | 24 hours |
| `refreshToken` | Yes | `/` | 7 days |

Cookie security settings:

- Development: `secure = false`, `sameSite = lax`.
- Production: `secure = true`, `sameSite = none`.

The JWT's own expiration is controlled by the environment variables. Cookie max age and JWT expiry should be aligned during deployment.

### 10.3 Supported token locations

The `Auth()` middleware checks:

1. `accessToken` cookie.
2. `Authorization: Bearer <token>` header.
3. Raw Authorization header value as a fallback.

The `OptionalAuth` middleware checks the access cookie or Bearer token. If no token is provided, it continues as a guest. If a supplied token is invalid or its account is unavailable, it returns an error rather than silently treating the request as a guest.

### 10.4 Role enforcement

Examples:

```ts
Auth(UserRole.ADMIN)
```

Allows only Admin.

```ts
Auth(UserRole.ADMIN, UserRole.STAFF)
```

Allows Admin and Staff.

```ts
Auth()
```

Requires a valid active account but does not restrict the role.

### 10.5 Guest token

Guest order creation and guest pre-order reservation generate a cryptographically random token.

- The raw token is returned to the guest once.
- The backend stores a SHA-256 hash in `guestTokenHash`.
- Payment operations accept the raw token through `x-guest-token`.
- The service hashes the supplied token and compares it with the stored hash.

Do not log, expose or persist this token in public URLs. Store it only as long as required for the guest's payment workflow.

---

## 11. Order and Pricing Workflow

### 11.1 Server-side pricing

The backend does not trust the frontend's cart price. The `priceCart()` helper:

1. Combines duplicate product IDs.
2. Checks the combined quantity for each product.
3. Fetches current product prices from PostgreSQL.
4. Rejects missing products.
5. Rejects unavailable products.
6. Rejects products whose category is inactive.
7. Calculates item subtotals using integer minor units (paisa/cents).
8. Returns order-item snapshots and subtotal.

The order stores product name and price snapshots so historical order items do not depend on later product-name or price changes.

### 11.2 Money calculations

The `src/utils/money.ts` helper uses `BigInt` for integer minor-unit calculations:

- `toCents()` converts a decimal amount to integer minor units.
- `toMoney()` converts minor units back to a two-decimal string.

This reduces floating-point rounding problems in price calculations.

### 11.3 Current delivery-charge behaviour

The current `priceCart()` implementation sets:

```ts
const deliveryChargeCents = 0n;
```

Therefore the backend currently calculates zero delivery charge for regular orders. A delivery-tier policy must be implemented in the backend before the frontend can charge different amounts by district or delivery zone.

### 11.4 Coupon redemption

Coupon validation and redemption are separate operations:

- `/coupons/validate` checks whether the coupon can be applied and returns a preview.
- `/orders` validates and redeems the coupon within the order-creation transaction.
- `usedCount` is incremented when the order is created with that coupon.
- A database row lock is used to prevent concurrent requests from overspending the usage limit.

### 11.5 Order status lifecycle

```text
PENDING
   |
   v
CONFIRMED
   |
   v
PREPARING
   |
   v
READY
   |
   v
OUT_FOR_DELIVERY
   |
   v
DELIVERED
```

Cancellation is permitted only from selected intermediate statuses according to the Admin/Customer role. Delivered and cancelled orders are terminal states in the current transition map.

---

## 12. bKash Payment Workflow

### 12.1 Payment integration

The bKash helper in `src/lib/bkash.ts` implements:

- Granting a token.
- Creating a tokenized checkout.
- Executing a payment.
- Querying payment status.
- Handling provider errors and limited diagnostic logging.

The bKash access token is cached in memory until close to its expiry. External requests use a 30-second timeout.

### 12.2 Payment sequence

```text
Customer / Guest
      |
      v
POST /api/v1/orders
      |
      v
Order + PENDING Payment created
      |
      v
POST /api/v1/payments/initiate/:orderId
      |
      v
Backend requests bKash checkout
      |
      v
Frontend redirects to checkoutUrl
      |
      v
Customer completes/cancels payment
      |
      v
Browser returns to configured callback URL
      |
      v
POST /api/v1/payments/verify
      |
      v
Backend executes or queries bKash
      |
      v
Checks payment ID, amount, BDT,
intent, invoice and transaction ID
      |
      v
Payment PAID / FAILED / remains PENDING
      |
      v
Order confirmed after successful payment
```

### 12.3 Payment methods actually supported by order creation

The database enum includes `NAGAD`, `STRIPE` and `SSLCOMMERZ`, but the current order validation and service accept only:

- `CASH_ON_DELIVERY`
- `BKASH`

The presence of an enum value does not mean its gateway integration is implemented.

### 12.4 Payment status rules

| Status | Meaning |
|---|---|
| `PENDING` | Payment initiated or awaiting confirmation. |
| `PAID` | Payment successfully verified/collected. |
| `FAILED` | Payment attempt failed, expired or was cancelled. |
| `REFUNDED` | Enum value exists in the database, but a complete refund workflow is not implemented in the current API. |

### 12.5 COD handling

- COD is created as a pending payment.
- A delivered COD order can be marked paid.
- A cancelled COD order can be marked failed.
- The Admin payment-status endpoint cannot manually change a bKash payment.
- The service rejects unsupported COD payment status transitions.

---

## 13. Pre-order Reservation Workflow

### 13.1 Event lifecycle

The Admin creates an event in `DRAFT`, then changes it to `ACTIVE` when it is ready for public booking.

The event contains:

- Linked product.
- Event title and description.
- Event price.
- Number of people served.
- Included items.
- Booking opening time.
- Booking closing time.
- Cooking date.
- Maximum quantity.
- Reserved quantity.
- Event status.

### 13.2 Booking availability

For an active event, the service calculates:

- `UPCOMING` — current time is before booking opening.
- `OPEN` — booking is open and capacity remains.
- `CLOSED` — booking closing time has passed.
- `SOLD_OUT` — reserved quantity has reached maximum quantity.

### 13.3 Preventing overbooking

The reservation service locks the event row inside a database transaction before checking remaining quantity and creating the order. It then increments `reservedQuantity` in that transaction.

When a pre-order is cancelled, the service decrements reserved quantity by the total reserved item quantity. This prevents cancelled reservations from permanently consuming capacity.

---

## 14. Database Design

The database is PostgreSQL. Prisma schema files are stored in `prisma/tables/` and migrations are stored in `prisma/migrations/`.

### 14.1 Database models

The supplied schema defines 14 models.

| Model | Main purpose | Important fields |
|---|---|---|
| `User` | Registered accounts and role | `name`, `email`, `phone`, `password`, `role`, `isActive` |
| `UserProfile` | Customer delivery profile | `deliveryAddress`, `city`, `area`, `postalCode` |
| `Category` | Food categories | `name`, `slug`, `description`, `imageUrl`, `isActive` |
| `Product` | Food/menu catalogue | `categoryId`, `name`, `slug`, `price`, `imageUrl`, `isAvailable`, `isFeatured`, `preparationTime` |
| `Order` | Regular and pre-order orders | `orderNumber`, `userId`, `customerName`, `customerPhone`, totals, `orderStatus`, `orderType` |
| `OrderItem` | Item snapshots inside an order | `productId`, `productName`, `productPrice`, `quantity`, `subtotal` |
| `Payment` | Payment attempts and results | `orderId`, `amount`, `paymentMethod`, `paymentStatus`, provider IDs, `paidAt` |
| `Coupon` | Discount rules | `code`, `discountType`, `discountValue`, limits, dates, `usedCount`, `isActive` |
| `OtpVerification` | Email OTP records | `email`, `otp`, `purpose`, `expiresAt` |
| `Wishlist` | Customer/guest food requests | customer contact, food request, `expectedTime`, `status`, `adminNote` |
| `RestaurantSetting` | Restaurant-wide settings | contact details, logo, address, timezone and links |
| `RestaurantHour` | Weekly opening hours | `restaurantSettingId`, `dayOfWeek`, `opensAt`, `closesAt`, `isClosed` |
| `PreOrderEvent` | Advance-booking events | product, price, dates, capacity and status |
| `ContentPage` | Editable website information pages | `slug`, `eyebrow`, `title`, `description`, JSON `sections`, `isPublished` |

### 14.2 Entity relationships

```mermaid
erDiagram
    USER ||--o| USER_PROFILE : has
    USER ||--o{ ORDER : places
    USER ||--o{ WISHLIST : submits
    CATEGORY ||--o{ PRODUCT : contains
    PRODUCT ||--o{ ORDER_ITEM : appears_in
    PRODUCT ||--o{ PRE_ORDER_EVENT : featured_in
    ORDER ||--|{ ORDER_ITEM : contains
    ORDER ||--o{ PAYMENT : has
    COUPON ||--o{ ORDER : applied_to
    PRE_ORDER_EVENT ||--o{ ORDER : reserves
    RESTAURANT_SETTING ||--o{ RESTAURANT_HOUR : defines
```

### 14.3 Important relationship behaviour

- A user deletion sets a related order's `userId` to null rather than deleting historical orders.
- A user profile is deleted when its user is deleted.
- A wishlist user's relation is set to null if the user is deleted.
- Order items cascade when an order is deleted.
- Product deletion is restricted while order items reference it.
- Payment deletion is restricted by its order relation unless the service explicitly deletes payments first.
- Category deletion is restricted while products reference it.
- Pre-order event deletion is restricted while orders reference it.
- Restaurant hours cascade when the restaurant settings record is deleted.

### 14.4 Identifiers

The schema uses ULID defaults for most business entities, including users, categories, products, order items, payments, coupons, pre-order events and wishlists. Some models use CUIDs, such as content pages and OTP records.

**Schema review note:** `Order.id` is declared as `String @id` without an explicit `@default(...)` in `prisma/tables/order.prisma`. The regular-order and pre-order creation services do not pass an `id` in their create payloads. The migration also creates the order ID column without a database default. Verify this schema/client/database mismatch before relying on either order-creation flow; add a consistent ID default or explicitly generate and pass an ID.

### 14.5 Migrations

The archive contains 10 migration directories:

1. `20261106124922_init`
2. `20261112093826_add_bkash_payment_fields`
3. `20261119075136_add_guest_token`
4. `20261124190258_add_user_profile_and_wishlist`
5. `20261124211545_add_wishlist_customer_address`
6. `20261125194900`
7. `20261127162955_create_otp_verification`
8. `20261201195814_add_restaurant_emails`
9. `20261202132842_add_pre_order_event`
10. `20261209182139`

The final migration creates the `content_pages` table.

### 14.6 Prisma schema configuration

`prisma.config.ts` points Prisma to:

```ts
schema: "prisma/tables"
```

The migration path is:

```text
prisma/migrations
```

The PostgreSQL connection URL is read from `DATABASE_URL`.

---

## 15. Enums and Status Values

### UserRole

```text
ADMIN
STAFF
CUSTOMER
```

### OrderStatus

```text
PENDING
CONFIRMED
PREPARING
READY
OUT_FOR_DELIVERY
DELIVERED
CANCELLED
```

### OrderType

```text
REGULAR
PRE_ORDER
```

### PaymentMethod

Database enum:

```text
CASH_ON_DELIVERY
BKASH
NAGAD
STRIPE
SSLCOMMERZ
```

Current order creation and payment services support only `CASH_ON_DELIVERY` and `BKASH`.

### PaymentStatus

```text
PENDING
PAID
FAILED
REFUNDED
```

A full refund workflow is not implemented in the current payment service.

### DiscountType

```text
PERCENTAGE
FIXED
FREE_DELIVERY
```

### PreOrderEventStatus

```text
DRAFT
ACTIVE
PAUSED
CANCELLED
COMPLETED
```

### WishlistStatus

```text
PENDING
APPROVED
REJECTED
```

### OtpPurpose

```text
REGISTRATION
LOGIN
FORGOT_PASSWORD
RESET_PASSWORD
EMAIL_VERIFICATION
```

The active authentication service uses `LOGIN` and `FORGOT_PASSWORD`. The other enum values are present in the schema but are not used by the active flows inspected in this archive.

---

## 16. Middleware and Shared Utilities

### 16.1 `Auth()`

File: `src/middleware/Auth.ts`

Responsibilities:

- Reads the access token from cookie or Authorization header.
- Verifies JWT signature and expiry.
- Checks that `tokenType` is `access`.
- Checks that `userId` exists in the payload.
- Loads the user from PostgreSQL.
- Rejects missing users and disabled accounts.
- Checks the required role list when roles are specified.
- Attaches the authenticated user to `req.user`.

### 16.2 `OptionalAuth`

File: `src/middleware/OptionalAuth.ts`

Used by endpoints that allow guests but can behave differently for registered customers.

- No token: request continues as guest.
- Valid token: current active user is attached to `req.user`.
- Invalid token or unavailable account: request is rejected.

### 16.3 `validateRequest()`

File: `src/middleware/validateRequest.ts`

- Runs a Zod object schema against `req.body`.
- Returns `400` with the first validation issue if parsing fails.
- Replaces `req.body` with parsed/transformed data on success.
- Calls `next()` after successful validation.

Query parameters are validated directly in controllers for several modules.

### 16.4 Upload middleware

File: `src/middleware/upload.ts`

- Uses Multer memory storage.
- Maximum file size: 5 MB.
- Accepts MIME types beginning with `image/`.
- Uses the multipart field name `image`.
- Converts Multer errors into `AppError(400, ...)`.

Restaurant logo validation applies an additional PNG/JPG/WebP restriction in the restaurant settings service.

### 16.5 Global error handler

File: `src/middleware/global-error-handler.ts`

- Handles application errors and unexpected errors.
- Returns `success: false` and a message.
- Includes stack traces only when `NODE_ENV` is `development`.

### 16.6 Not-found middleware

File: `src/middleware/not-found.ts`

Unmatched requests are converted into a `404` error with the original URL in the internal error message.

### 16.7 `catchAsync()`

Wraps asynchronous Express handlers and forwards rejected promises to Express error handling.

### 16.8 Password utilities

Files:

- `src/utils/password.ts`
- `src/config/index.ts`

Passwords are hashed and checked using `bcryptjs`. The number of salt rounds is controlled by `BCRYPT_SALT_ROUNDS`.

### 16.9 JWT utilities

File: `src/utils/token.ts`

Exports:

- `createToken()`
- `createRefreshToken()`
- `verifyToken()`
- `verifyRefreshToken()`

Access and refresh tokens use separate secrets.

### 16.10 Money utilities

File: `src/utils/money.ts`

Uses integer minor units and `BigInt` to avoid floating-point arithmetic in order and coupon calculations.

---

## 17. Image Upload and Cloudinary

The backend uses Cloudinary for remote image storage.

### Product images

- Upload folder: `food-ordering/products`.
- Product creation requires an image.
- Product update accepts an optional replacement image.
- Old images are deleted after a successful replacement.
- If product creation/update fails after a new image upload, the new image is cleaned up where the service handles that failure.

### Category images

- Upload folder: `food-ordering/categories`.
- Category creation accepts an optional image.
- Category update accepts an optional replacement image.
- Old images are deleted after a successful replacement.
- Category deletion attempts to delete its stored Cloudinary image.

### Restaurant logo

- Upload folder: `food-ordering/restaurant`.
- Optional file field: `image`.
- Allowed logo MIME types: PNG, JPEG and WebP.
- Old logo is cleaned up after successful settings update.

### Required environment variables

```env
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Do not expose the Cloudinary API secret in frontend code.

---

## 18. Email and OTP System

### 18.1 Email provider

`src/lib/nodemailer.ts` configures Nodemailer with Gmail service authentication using:

- `SMTP_USER`
- `SMTP_PASSWORD`

`src/utils/sendEmail.ts` renders an EJS template and sends the generated HTML email.

### 18.2 Email templates

| Template | Purpose |
|---|---|
| `welcome-email.ejs` | Sent after customer registration. |
| `otp-verification.ejs` | Admin/Staff login OTP. |
| `password-reset-otp.ejs` | Password recovery OTP. |

### 18.3 OTP generation

File: `src/utils/otp.utils.ts`

- Generates a cryptographically random six-digit code.
- Saves it with email and purpose.
- Sets expiry to five minutes.
- Uses a unique composite key of email + purpose.
- Replaces an existing OTP for the same email/purpose.

### 18.4 OTP verification

The active `verifyOtp()` function checks email, code, purpose and expiry. A valid OTP is deleted as it is consumed.

### 18.5 Expired OTP cleanup

File: `src/utils/otpCleanup.cron.ts`

The server starts a cron task:

```text
* * * * *
```

This runs every minute and deletes expired OTP records.

### 18.6 Email environment variables

```env
SMTP_USER=
SMTP_PASSWORD=
EMAIL_SENDER=
```

`EMAIL_SENDER` is loaded by the configuration module, but the current `sendEmail()` implementation uses the static sender label `Lifeline Dispatch`. Align the sender configuration and application branding before production.

---

## 19. Environment Variables

Create a `.env` file in the backend root directory. Never put real secrets in source control.

| Variable | Required for | Description |
|---|---|---|
| `NODE_ENV` | Runtime | `development` or `production`. |
| `PORT` | Server | API listening port; defaults to `5000`. |
| `DATABASE_URL` | Database | PostgreSQL connection string. |
| `FRONTEND_URL` | CORS | Exact frontend origin allowed to make credentialed requests. |
| `BACKEND_URL` | Configuration | Read into config, but no active runtime use was found in the inspected source. |
| `BCRYPT_SALT_ROUNDS` | Passwords | bcrypt salt rounds. |
| `JWT_ACCESS_SECRET` | Authentication | Secret for access tokens. |
| `JWT_REFRESH_SECRET` | Authentication | Secret for refresh tokens. |
| `JWT_ACCESS_EXPIRES_IN` | Authentication | Access-token expiry; supports fallback alias `JWT_EXPIRES_IN`. |
| `JWT_REFRESH_EXPIRES_IN` | Authentication | Refresh-token expiry. |
| `JWT_SECRET` | Legacy fallback | Used only as a fallback if `JWT_ACCESS_SECRET` is not supplied. |
| `JWT_EXPIRES_IN` | Legacy fallback | Used only as a fallback if `JWT_ACCESS_EXPIRES_IN` is not supplied. |
| `CLOUDINARY_CLOUD_NAME` | Image upload | Cloudinary cloud name. |
| `CLOUDINARY_API_KEY` | Image upload | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | Image upload | Cloudinary API secret. |
| `BKASH_BASE_URL` | Online payment | bKash API base URL. |
| `BKASH_USERNAME` | Online payment | bKash merchant username. |
| `BKASH_PASSWORD` | Online payment | bKash merchant password. |
| `BKASH_APP_KEY` | Online payment | bKash application key. |
| `BKASH_APP_SECRET` | Online payment | bKash application secret. |
| `BKASH_CALLBACK_URL` | Online payment | bKash browser callback URL. |
| `SMTP_USER` | Email | Gmail SMTP account. |
| `SMTP_PASSWORD` | Email | SMTP/Gmail credential. |
| `EMAIL_SENDER` | Email configuration | Loaded by config, but the current send helper uses a static sender label. |

### Example `.env`

Use placeholders only; replace them with your own private values:

```env
NODE_ENV=development
PORT=5000

DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/side_kitchen?schema=public"

FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:5000

BCRYPT_SALT_ROUNDS=12

JWT_ACCESS_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET
JWT_REFRESH_SECRET=REPLACE_WITH_ANOTHER_LONG_RANDOM_SECRET

JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

CLOUDINARY_CLOUD_NAME=YOUR_CLOUD_NAME
CLOUDINARY_API_KEY=YOUR_API_KEY
CLOUDINARY_API_SECRET=YOUR_API_SECRET

BKASH_BASE_URL=YOUR_BKASH_API_BASE_URL
BKASH_USERNAME=YOUR_BKASH_USERNAME
BKASH_PASSWORD=YOUR_BKASH_PASSWORD
BKASH_APP_KEY=YOUR_BKASH_APP_KEY
BKASH_APP_SECRET=YOUR_BKASH_APP_SECRET
BKASH_CALLBACK_URL=https://your-frontend-domain.com/payment/bkash/callback

SMTP_USER=YOUR_EMAIL_ADDRESS
SMTP_PASSWORD=YOUR_EMAIL_APP_PASSWORD
EMAIL_SENDER=Side Kitchen
```

The actual `.env.example` in the archive contains only part of the runtime configuration. Add the missing Cloudinary, bKash and SMTP variables to the example file, but never commit actual credentials.

### Important local-origin setting

The supplied backend `.env.example` sets:

```env
FRONTEND_URL=http://localhost:5173
```

The supplied frontend is a Next.js application whose standard development port is `3000`. For local development, set `FRONTEND_URL=http://localhost:3000`, unless the frontend is deliberately running on another port.

The CORS middleware uses one configured origin and enables credentials. The origin must exactly match the browser's frontend origin.

---

## 20. Installation and Local Setup

### Requirements

- Node.js compatible with the project.
- npm.
- PostgreSQL.
- A database user with permission to create/use the project database.
- Cloudinary credentials for image-upload testing.
- Gmail SMTP credentials for email/OTP testing.
- bKash merchant credentials for online-payment testing.

### Step 1 — Extract/open the backend project

Open a terminal in the backend root directory, where `package.json` is located.

### Step 2 — Install dependencies

```bash
npm install
```

### Step 3 — Create environment file

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

Edit `.env` and set the PostgreSQL connection string, frontend origin, JWT secrets and any external integration credentials you need.

### Step 4 — Create PostgreSQL database

Create the database named in `DATABASE_URL`.

Example database name:

```text
side_kitchen
```

The database must exist before Prisma migrations can be applied.

### Step 5 — Generate Prisma Client

```bash
npm run prisma:generate
```

### Step 6 — Apply existing migrations

```bash
npm run prisma:migrate
```

The script runs `prisma migrate dev`. It applies pending migrations and is intended for development.

### Step 7 — Start the development server

```bash
npm run dev
```

The default port is `5000`.

### Step 8 — Check API health

Open:

```text
http://localhost:5000/
```

Expected response:

```json
{
  "success": true,
  "message": "API is running"
}
```

### Step 9 — Check the versioned API

For example:

```text
http://localhost:5000/api/v1/categories
```

This endpoint returns the active categories if the database connection and schema are ready.

---

## 21. Prisma Database Commands

### Generate Prisma Client

```bash
npm run prisma:generate
```

Run this after changing Prisma model files.

### Create/apply a development migration

```bash
npm run prisma:migrate -- --name descriptive_migration_name
```

Example:

```bash
npm run prisma:migrate -- --name add_delivery_zone
```

### Apply existing migrations in development

```bash
npm run prisma:migrate
```

### Push schema without creating a migration

```bash
npm run prisma:push
```

`db push` is useful for local prototyping, but migration history should be used for controlled production schema changes.

### Open Prisma Studio

```bash
npm run prisma:studio
```

Prisma Studio provides a visual interface for inspecting database records.

### Production migration deployment

For a production deployment, use Prisma's deployment migration command:

```bash
npx prisma migrate deploy
```

Do not use `prisma migrate dev` as the production migration deployment process.

---

## 22. Build and Run

### Available package scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Runs `tsx watch src/index.ts` for development. |
| `npm run build` | Compiles TypeScript with `tsc`. |
| `npm run start` | Runs `node dist/index.js`. |
| `npm run prisma:generate` | Generates Prisma Client. |
| `npm run prisma:migrate` | Runs `prisma migrate dev`. |
| `npm run prisma:push` | Runs `prisma db push`. |
| `npm run prisma:studio` | Opens Prisma Studio. |

### Production build

```bash
npm run prisma:generate
npm run build
```

### Start production server

```bash
npm run start
```

The TypeScript configuration compiles source files from `src/` into `dist/`.

### Test script

The supplied `package.json` does not define a `test` script. Automated unit/integration test infrastructure was not found in the supplied archive. Add tests before relying on automated regression checks.

---

## 23. Error Handling

### Application errors

`src/utils/AppError.ts` defines an error class with an HTTP status code and message.

Services throw `AppError` for expected business failures, such as:

- Duplicate email or phone.
- Invalid or expired OTP.
- Disabled account.
- Missing product/category/order.
- Unavailable product.
- Invalid coupon.
- Order state conflict.
- Insufficient pre-order capacity.
- Payment verification failure.
- Restricted deletion.

### Validation errors

Zod validation errors are converted to HTTP `400`. The current middleware returns the first issue's message.

### Unexpected errors

Unexpected errors are handled by `globalErrorHandler`. The default status is `500`.

### External service errors

bKash and Cloudinary errors are converted to application errors in relevant services. bKash checkout failures use limited diagnostic logging to avoid printing full request data or secrets.

---

## 24. Security Notes

The following security mechanisms are present in the source:

- Passwords are stored as bcrypt hashes.
- Access and refresh JWTs use separate secrets.
- Authentication cookies are HttpOnly.
- Production cookies use `Secure` and `SameSite=None`.
- Protected routes reload the user and check active status.
- Role checks are performed on protected routes.
- Request bodies are validated with Zod where configured.
- Product prices are recalculated by the backend.
- Guest payment tokens are stored as SHA-256 hashes.
- bKash payments are verified against provider data.
- Coupon usage is locked and redeemed transactionally.
- Pre-order event capacity is protected by row locking.
- Error stack traces are limited to development mode.

### Production hardening recommendations

The following controls were not found in the supplied source and should be considered before public production exposure:

1. Add rate limiting for login, OTP, password recovery, payment initiation and public tracking endpoints.
2. Add a security-header middleware such as Helmet.
3. Review CSRF protection for cookie-authenticated requests, especially because production cookies use `SameSite=None`.
4. Add request-size limits for JSON and URL-encoded bodies.
5. Add structured request logging with sensitive fields redacted.
6. Add audit logs for role changes, account disabling, order cancellation, payment changes and content/settings changes.
7. Add automated tests for role restrictions and guest-token ownership.
8. Review whether authentication tokens need to be returned in JSON as well as HttpOnly cookies.
9. Add monitoring and alerts for database connectivity, email delivery, Cloudinary failures and bKash verification failures.
10. Rotate any credentials that have been exposed outside a trusted secret-management environment.

These are recommendations based on the source inventory; they are not claims that a production security audit has been completed.

---

## 25. Code Review Findings and Items to Verify

The following items were identified while inspecting the supplied backend source. They are intentionally separated from the description of implemented functionality.

### 25.1 Order ID default — high priority

`prisma/tables/order.prisma` declares:

```prisma
id String @id
```

There is no explicit Prisma default or SQL column default in the supplied migration. However:

- `orderService.CreateOrder()` does not pass an `id`.
- `preOrderService.CreatePreOrderReservation()` also does not pass an `id`.

The generated Prisma Client included in the archive appears to allow an optional order ID, which may indicate generated-client/schema drift. Verify the generated client against the actual schema and database. Add a consistent default such as a ULID/CUID default or explicitly generate the ID in both creation services, then regenerate Prisma Client and create a migration. Test both regular and pre-order creation after the fix.

### 25.2 Payment refund flow — high priority

`PaymentStatus.REFUNDED` exists in the Prisma enum and is accepted by the payment-status request schema. However:

- `UpdatePaymentStatus()` only permits COD status changes to `PAID` or `FAILED`.
- Online payments must be verified by bKash.
- There is no refund endpoint or bKash refund implementation in the active payment routes/services.
- Order cancellation rejects an already-paid order until a refund has been processed.

A complete refund workflow is therefore not available through the current API. Implement a provider-supported refund operation and its authorization/audit flow before presenting refunds as an available feature.

### 25.3 Delivery charge is currently zero

`src/modules/order/order-pricing.ts` currently sets `deliveryChargeCents` to `0n`.

District-based delivery charges are not implemented in this pricing function. Implement and test delivery rules in the backend if the business requires different delivery fees by area.

### 25.4 Payment enum values exceed active gateway support

The database enum contains `NAGAD`, `STRIPE` and `SSLCOMMERZ`, but the current order schema and service accept only COD and bKash. Either implement the additional gateways end-to-end or keep them out of customer-facing payment selection until they are supported.

### 25.5 Email sender branding/configuration

`EMAIL_SENDER` is read by the config module but the active email helper uses:

```ts
from: "Lifeline Dispatch"
```

This does not match the Side Kitchen brand. Use the configured sender identity and align it with the verified email provider/domain.

### 25.6 Forgot-password email failure handling

The forgot-password service catches and logs email-delivery errors, then returns the same generic success message. This avoids revealing whether an account exists, but it can make a failed email delivery difficult for the customer to diagnose. Add internal monitoring/alerting for failed OTP delivery without exposing account existence to the public API.

### 25.7 Access-cookie lifetime versus JWT expiry

The authentication controller sets the access cookie's browser `maxAge` to 24 hours, while the JWT expiry is separately configured by `JWT_ACCESS_EXPIRES_IN` (the example uses `15m`). Align cookie lifetime and token expiry to avoid stale cookies remaining in the browser after the JWT has expired.

### 25.8 Login email validation

The login Zod schema currently validates the `email` field as a string with a minimum length rather than applying the email validator used by registration and password recovery. Consider using `z.string().trim().email()` for consistent validation.

### 25.9 OptionalAuth and stale cookies

`OptionalAuth` allows requests with no token, but rejects an invalid or expired token. A browser with an expired access cookie may therefore receive an authentication error on a route that otherwise allows guests. Test this behaviour for guest checkout, food requests and guest pre-order reservations.

### 25.10 Environment example is incomplete

The supplied `.env.example` omits the Cloudinary, bKash and SMTP variables read by the application. Add placeholder entries for every required integration variable.

### 25.11 Unused configuration values

`BACKEND_URL` and `EMAIL_SENDER` are loaded into the configuration object, but active usage was not found for `BACKEND_URL`, and the email helper does not use `EMAIL_SENDER`. Remove unused settings or wire them into the implementation deliberately.

### 25.12 No seed script

No Prisma seed script or default Admin-creation workflow was found in the supplied `package.json` or source archive. Plan a secure initial Admin provisioning process. Do not make public registration accept an Admin/Staff role.

### 25.13 No automated test script

The supplied package scripts do not include a test command. Add unit tests for service rules and integration tests for authentication, checkout, order status, coupons, pre-orders and payment verification.

### 25.14 Existing `.env` file in the archive

The supplied ZIP contains a `.env` file in addition to `.env.example`. The README does not reproduce its values. Keep `.env` out of Git and shared archives. If its credentials were distributed beyond a trusted environment, rotate the database, JWT, Cloudinary, bKash and email credentials.

### 25.15 Root health-check path

The actual Express app defines the health endpoint at:

```http
GET /
```

It is not mounted at `/api/v1`. Keep deployment health-check configuration consistent with the actual route.

### 25.16 Admin delivery action and pending bKash payment

In `orderService.UpdateOrderStatus()`, an Admin can pass the delivery check for an order that still has a pending bKash payment. The subsequent payment update includes pending `BKASH` records when the actor is Admin, and can mark them `PAID` as part of the delivery update. Staff delivery updates are limited to COD payments in that code path.

Confirm that this is an intentional manual reconciliation policy. If bKash must only become paid after provider verification, do not let an order-status action mark a pending bKash payment as paid.

### 25.17 Admin user email update accepts null in validation

The Admin user-update Zod schema permits `email: null`, but the Prisma `User.email` field is required and the TypeScript interface describes the field as an optional string. Sending `null` can therefore fail at the database layer. Remove `null` from the validation schema or implement a deliberate email-removal policy that is compatible with the database model.

### 25.18 Restaurant timezone is returned but not editable

`RestaurantSetting` has a `timezone` field and the public GET endpoint returns it. However, `saveRestaurantSettingSchema` does not accept `timezone`, so the current PUT endpoint cannot update it. Add timezone validation and service support if Admin timezone editing is required.

### 25.19 Email template deployment path

`sendEmail()` loads EJS files from `process.cwd()/src/templates/`. The TypeScript build does not define a step to copy EJS templates into `dist/`. If production deployment packages only compiled `dist/` files, email templates may be missing. Ensure `src/templates/` is included in the deployed artifact or add a build step to copy templates to a stable runtime location.

### 25.20 Registration returns token values in JSON

The registration and login controllers set HttpOnly cookies, but also include access and refresh token strings in response data. If the frontend relies only on cookie authentication, consider removing raw token values from JSON responses to reduce exposure to browser JavaScript and accidental logging.

### 25.21 Staff can cancel through the order-status endpoint

The dedicated `PATCH /orders/:id/cancel` route allows Admin and the owning Customer, not Staff. However, `PATCH /orders/:id/status` is available to Admin and Staff, and the service's transition map includes `CANCELLED` from several statuses without a Staff-specific prohibition. A Staff account can therefore set `orderStatus: "CANCELLED"` through the status endpoint even though the current Staff UI disables its cancellation control.

If Staff should not cancel orders, enforce that restriction inside `UpdateOrderStatus()` on the backend; hiding the button in the frontend is not sufficient authorization.

---

## 26. Deployment Checklist

### Application

- [ ] Install dependencies with the committed lock file.
- [ ] Generate Prisma Client.
- [ ] Run the TypeScript production build.
- [ ] Set `NODE_ENV=production`.
- [ ] Set the production `PORT`.
- [ ] Configure a process manager or hosting platform to restart the server after failure.
- [ ] Configure HTTPS at the public ingress/load balancer.

### Database

- [ ] Create a production PostgreSQL database.
- [ ] Set a secure `DATABASE_URL`.
- [ ] Run `npx prisma migrate deploy`.
- [ ] Verify all 10 existing migrations are applied.
- [ ] Verify the Order ID default issue is resolved.
- [ ] Configure automated database backups.
- [ ] Test restore procedures.

### Authentication and CORS

- [ ] Generate strong independent JWT access and refresh secrets.
- [ ] Set access and refresh expiry values.
- [ ] Set `FRONTEND_URL` to the exact production frontend origin.
- [ ] Verify credentialed CORS requests.
- [ ] Verify production cookie `Secure` and `SameSite` behaviour.
- [ ] Test Admin/Staff OTP login.
- [ ] Test refresh and logout.

### External services

- [ ] Configure Cloudinary.
- [ ] Configure Gmail SMTP or the selected email provider.
- [ ] Configure bKash merchant credentials and the correct API base URL.
- [ ] Set the exact bKash callback URL.
- [ ] Test bKash success, failure, cancellation and pending responses.

### API and operations

- [ ] Test public catalogue routes.
- [ ] Test all role-protected routes.
- [ ] Test customer and guest checkout.
- [ ] Test public order tracking.
- [ ] Test coupon limits and concurrent redemption.
- [ ] Test pre-order capacity under concurrent reservations.
- [ ] Test cancellation and capacity release.
- [ ] Test reports in `Asia/Dhaka`.
- [ ] Add rate limiting, security headers and monitoring.
- [ ] Confirm `.env` is not deployed in source control or exposed publicly.

---

## 27. Testing Checklist

The supplied project does not currently provide an automated test script. The following is a manual acceptance checklist for a staging environment.

### Authentication

- [ ] Register a customer with valid details.
- [ ] Reject duplicate email.
- [ ] Reject duplicate phone.
- [ ] Login with correct and incorrect passwords.
- [ ] Verify Admin login requires OTP.
- [ ] Verify Staff login requires OTP.
- [ ] Reject expired or incorrect OTP.
- [ ] Verify disabled users cannot log in.
- [ ] Request a password reset.
- [ ] Reset password with a valid OTP.
- [ ] Verify old password no longer works.
- [ ] Verify logout clears cookies.
- [ ] Verify refresh token produces a new access token.

### Users and permissions

- [ ] Admin can list and search users.
- [ ] Admin can update user role.
- [ ] Admin can disable and re-enable a user.
- [ ] Customer can update own profile.
- [ ] Customer cannot update own role.
- [ ] Customer cannot read another customer's profile/order data.
- [ ] Staff cannot call Admin-only user management endpoints.

### Categories and products

- [ ] Create category with and without image.
- [ ] Reject duplicate category name/slug.
- [ ] Public category list hides inactive categories.
- [ ] Admin category list includes inactive categories.
- [ ] Create product with image.
- [ ] Reject product creation without image.
- [ ] Public product list hides unavailable products.
- [ ] Test search, category, price, pagination and sorting.
- [ ] Staff can change availability but cannot edit price or delete products.
- [ ] Prevent category/product deletion when references exist.

### Orders and coupons

- [ ] Create a guest COD order.
- [ ] Create a customer COD order.
- [ ] Create a bKash order.
- [ ] Reject unavailable product.
- [ ] Reject invalid quantity.
- [ ] Verify server recalculates price.
- [ ] Verify duplicate product IDs are combined.
- [ ] Validate a valid coupon.
- [ ] Reject expired/inactive coupon.
- [ ] Reject usage-limit and per-user-limit violations.
- [ ] Verify coupon usage increments only on order creation.
- [ ] Verify order status transitions.
- [ ] Verify customer can cancel only their own eligible order.
- [ ] Verify Staff can delete only cancelled orders.
- [ ] Verify order tracking requires matching phone number.

### Payments

- [ ] Initiate bKash checkout.
- [ ] Reuse an existing pending checkout where appropriate.
- [ ] Verify successful bKash payment.
- [ ] Verify provider-confirmed failure.
- [ ] Verify cancellation callback.
- [ ] Verify mismatched amount is rejected.
- [ ] Verify mismatched invoice is rejected.
- [ ] Verify duplicate paid attempts are rejected/reconciled.
- [ ] Verify guest payment requires the guest token.
- [ ] Verify COD can be marked paid only after delivery.
- [ ] Verify refund functionality is not exposed as complete until implemented.

### Pre-orders

- [ ] Create event in Draft status.
- [ ] Activate an event with valid dates.
- [ ] Reject invalid booking date sequence.
- [ ] Reject booking before opening time.
- [ ] Reject booking after closing time.
- [ ] Reject reservation exceeding available quantity.
- [ ] Run concurrent reservations and verify no overbooking.
- [ ] Verify customer reservation history.
- [ ] Verify Admin/Staff event reservations.
- [ ] Cancel reservation and verify capacity is released.
- [ ] Prevent deletion of event with existing orders.

### Restaurant settings and content pages

- [ ] Read restaurant settings publicly.
- [ ] Save all seven opening-hour records.
- [ ] Reject invalid phone and URL formats.
- [ ] Upload PNG/JPG/WebP logo.
- [ ] Reject unsupported logo format.
- [ ] Create content page through Admin PUT.
- [ ] Read published content publicly.
- [ ] Verify unpublished content returns 404 publicly.
- [ ] Verify Admin can edit unpublished content.

### Reports

- [ ] Run a report for a single day.
- [ ] Run a report across multiple days.
- [ ] Reject invalid date.
- [ ] Reject end date earlier than start date.
- [ ] Reject date range above 366 days.
- [ ] Verify daily sales are grouped using Dhaka dates.
- [ ] Verify sales use paid payment timestamps.

---

## 28. Troubleshooting

| Problem | What to check |
|---|---|
| Server does not start | Check Node.js version, npm dependencies, `.env`, port availability and TypeScript errors. |
| Database connection fails | Check PostgreSQL service, database existence, credentials and `DATABASE_URL`. |
| Prisma Client import/generated model error | Run `npm run prisma:generate` and verify the schema path in `prisma.config.ts`. |
| Migration fails | Check migration history, database permissions and schema drift. |
| Frontend receives CORS error | Match `FRONTEND_URL` exactly with the browser origin and keep credentialed CORS enabled. |
| Login returns 401 | Check email/password, account status, cookie delivery and JWT secrets. |
| Admin/Staff OTP not received | Check SMTP credentials, Gmail security/app-password configuration, spam folder and email template path. |
| Image upload fails | Check Cloudinary credentials, file field name `image`, image MIME type and 5 MB limit. |
| bKash checkout fails | Check all bKash environment variables, merchant credentials, API base URL and callback URL. |
| bKash verification remains pending | Check provider transaction status and ensure callback `paymentID` is correct. |
| Guest payment returns 403 | Send the original guest token in the `x-guest-token` header. |
| Guest request is rejected | Check whether the browser is sending an expired/stale access cookie. |
| Coupon validation fails | Check active status, date range, minimum amount, usage limit and per-user limit. |
| Pre-order is sold out | Check `maxQuantity`, `reservedQuantity` and cancellation/capacity-release logic. |
| Content page returns 404 | Check slug and `isPublished`; create the page through the Admin PUT endpoint if it does not exist. |
| Order creation fails at database insert | Verify the Order ID default/client/schema mismatch documented in Section 25.1. |

---

## 29. Important Files for Developers

| File | Why it matters |
|---|---|
| `src/app.ts` | Express app, global middleware and route registration. |
| `src/server.ts` | Database connection, cron startup and HTTP listener. |
| `src/config/index.ts` | Environment-variable configuration. |
| `src/middleware/Auth.ts` | JWT authentication and role checks. |
| `src/middleware/OptionalAuth.ts` | Guest/customer authentication behaviour. |
| `src/middleware/validateRequest.ts` | Zod body validation. |
| `src/middleware/upload.ts` | Image upload limits and multipart field handling. |
| `src/middleware/global-error-handler.ts` | Standard error responses. |
| `src/lib/prisma.ts` | Prisma/PostgreSQL client. |
| `src/lib/bkash.ts` | bKash provider API integration. |
| `src/lib/cloudinary.ts` | Cloudinary client configuration. |
| `src/lib/nodemailer.ts` | Email transport configuration. |
| `src/modules/order/order-pricing.ts` | Server-side cart price calculation. |
| `src/modules/coupon/coupon-pricing.ts` | Coupon validation and redemption. |
| `src/modules/order/order.service.ts` | Order lifecycle and status rules. |
| `src/modules/payment/payment.service.ts` | Payment ownership, initiation and verification. |
| `src/modules/pre-order/pre-order.service.ts` | Event booking, capacity and reservation logic. |
| `src/utils/token.ts` | JWT creation and verification. |
| `src/utils/otp.utils.ts` | OTP creation, verification and deletion. |
| `src/utils/otpCleanup.cron.ts` | Expired OTP cleanup schedule. |
| `prisma/tables/` | Database schema. |
| `prisma/migrations/` | Database change history. |

---

## 30. Documentation Scope

This README is based on the backend source files, route registrations, validation schemas, service implementations, Prisma models, migrations, package scripts and environment-variable usage found in the supplied `backendzip.zip`.

The endpoint count is a static source-code inventory. The documentation does not claim that all 74 endpoints have been run successfully against a live PostgreSQL database or external payment/email/image services.

Before production deployment:

- Resolve the Order ID default/client/schema mismatch.
- Implement or explicitly exclude refund processing.
- Implement the required delivery-charge rules.
- Align environment examples, email branding and token-cookie expiry.
- Add automated tests and production security hardening.
- Run the full staging acceptance checklist.

