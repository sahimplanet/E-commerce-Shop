# Firestore Security Specification

## Data Invariants
1. User profiles (`/users/{userId}`) contain PII (`email`) and may only be read, created, or updated by the owning Firebase Auth user (`request.auth.uid == userId`).
2. Products (`/products/{productId}`) are publicly readable for storefront browsing, and only authenticated creators (`incoming().ownerId == request.auth.uid`) may create or delete their products; updates are strictly scoped to owner edits or stock decrements.
3. Chat messages (`/chatMessages/{messageId}`) belong to a signed-in user (`userId == request.auth.uid`) and cannot be read or listed by other shoppers.
4. Orders (`/orders/{orderId}`) require authentication, must bind `userId == request.auth.uid`, enforce server timestamps (`request.time`), and remain immutable once `status == 'Confirmed'`.

## Dirty Dozen Adversarial Payloads
1. Unauthenticated read of `/users/{userId}` -> `PERMISSION_DENIED`
2. Cross-user read of `/users/otherUid` -> `PERMISSION_DENIED`
3. Shadow field injection (`isAdmin: true`) on `/users/{userId}` -> `PERMISSION_DENIED`
4. Spoofed `ownerId` on `/products/{productId}` creation -> `PERMISSION_DENIED`
5. Oversized `title` (> 120 chars) or negative `price` on `/products/{productId}` -> `PERMISSION_DENIED`
6. Invalid document ID (`../../evil`) on `/products/{productId}` -> `PERMISSION_DENIED`
7. Client-forged `createdAt` timestamp on `/products/{productId}` -> `PERMISSION_DENIED`
8. Unauthenticated order creation on `/orders/{orderId}` -> `PERMISSION_DENIED`
9. Cross-user list query on `/orders` without `userId == request.auth.uid` -> `PERMISSION_DENIED`
10. Modifying a confirmed order status on `/orders/{orderId}` -> `PERMISSION_DENIED`
11. Cross-user read of `/chatMessages/{messageId}` -> `PERMISSION_DENIED`
12. Unbounded `items` array (> 50 elements) on `/orders/{orderId}` -> `PERMISSION_DENIED`
