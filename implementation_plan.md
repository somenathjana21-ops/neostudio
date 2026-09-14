# Implementation Plan — Audit Fixes

## Phase 1: Critical Security & Architecture

### 1.1 Fix `select("*")` on client_messages
- **File**: `src/lib/server/clientMessages.ts:243`
- **Change**: Replace `.select("*")` with explicit column list matching `MessageRow` type
- **Done when**: No `select("*")` in query modules; explicit columns used

### 1.2 Refactor proxy.ts middleware
- **File**: `src/proxy.ts:7-28`
- **Change**: Remove `jwtVerify` block; keep only cookie presence check + redirect to `/login`
- **Done when**: Middleware only checks `neo_session` cookie exists; Server Components enforce via `requireMember()`

### 1.3 Add error logging to pruneOldLoginAttempts catch
- **File**: `src/app/api/auth/login/route.ts:95`
- **Change**: `.catch(err => console.error("pruneOldLoginAttempts failed", err))`
- **Done when**: Errors logged, not silently swallowed

## Phase 2: Auth Robustness

### 2.1 Make DUMMY_HASH module-private
- **File**: `src/lib/server/auth.ts:15`
- **Change**: Remove `export` keyword
- **Done when**: `DUMMY_HASH` not exported from module

### 2.2 Document Vercel x-real-ip trust assumption
- **File**: `src/app/api/auth/login/route.ts:19-26`
- **Change**: Add JSDoc comment explaining proxy trust boundary
- **Done when**: Clear documentation of IP extraction logic

### 2.3 Document requireAdmin() throws
- **File**: `src/lib/server/auth.ts:146-152`
- **Change**: Add `@throws` JSDoc
- **Done when**: Callers aware it throws rather than returning Result

## Phase 3: Data Integrity — Inquiry Conversion (RPC)

### 3.1 Create SQL migration for convert_inquiry RPC
- **File**: `supabase/migrations/[timestamp]_convert_inquiry_rpc.sql`
- **Change**: Atomic function doing client insert + inquiry update in single transaction
- **Done when**: Migration applies cleanly; function exists in Supabase

### 3.2 Update convertInquiryToClient to call RPC
- **File**: `src/lib/server/inquiries.ts:36-78`
- **Change**: Replace 2-query logic with `supabaseAdmin.rpc("convert_inquiry", {...})`
- **Done when**: Function uses RPC; returns new client ID

### 3.3 Update convertInquiryAction to handle RPC
- **File**: `src/lib/server/actions/inquiries.ts:65-101`
- **Change**: Handle RPC return/error shape
- **Done when**: Action works with new RPC-based conversion

## Phase 4: Low-Risk Polish

### 4.1 Fix LightboxModal ARIA
- **File**: `src/app/(panel)/panel/clients/[id]/LightboxModal.tsx:89`
- **Change**: Remove `role="presentation"` from outer wrapper
- **Done when**: Proper ARIA dialog semantics

### 4.2 Add images.remotePatterns to next.config.ts
- **File**: `next.config.ts`
- **Change**: Add Supabase Storage URL patterns for portfolio and client-vault buckets
- **Done when**: Config includes remotePatterns for future next/image usage

### 4.3 Add runtime assertion in Toast
- **File**: `src/components/ui/Toast.tsx:22`
- **Change**: Validate resolvedSurface exists in SURFACES
- **Done when**: Invalid surface prop throws or warns in dev

## Phase 5: Verification

### 5.1 Run npm run verify
- **Command**: `npm run verify` (typecheck + lint + build)
- **Done when**: Exit code 0

### 5.2 Visual QA
- **Routes**: `/login`, `/panel/clients/[id]`, `/work/[slug]`, `/`
- **Viewports**: 375, 768, 1440
- **Done when**: Look test 8/8 on modified routes

### 5.3 Update docs/PROGRESS.md
- **Done when**: Progress file reflects fixes with status