# MULTI-VENDOR CAR RENTAL PLATFORM
## Complete Real-World Project Blueprint

**Project Type:** Multi-Vendor Self-Drive Car Rental Platform  
**Technology:** MERN Stack  
**Currency:** INR (₹)  
**Architecture:** User + Vendor + Admin  
**Payment Gateway:** Razorpay  
**Image Storage:** Cloudinary  
**Authentication:** JWT + OTP + bcrypt

---

# 1. USER PANEL

## A. User Authentication
- User Registration
- User Login
- User Logout
- Email Verification through OTP
- Mobile Number Verification through OTP
- Forgot Password
- Verify Forgot Password OTP
- Resend OTP
- Reset Password
- Change Password
- Access Token Authentication
- Refresh Token Management
- Account Deactivation
- Account Deletion Request

## B. User Profile Management
- View Profile
- Update Name
- Update Email
- Update Mobile Number
- Update Profile Picture
- Date of Birth
- Gender
- Manage Address
- Add Multiple Addresses
- Edit Address
- Delete Address
- Change Password
- View Account Status

## C. Driving License Management
- Upload Driving License
- Upload Front Side
- Upload Back Side
- Driving License Number
- License Holder Name
- Date of Birth
- License Expiry Date
- License Verification Status
- View License Details
- Update License
- Admin Verification
- Rejection Reason
- Re-upload Rejected Documents

## D. Car Browsing
- View All Approved Cars
- View Car Details
- View Car Images
- View Car Features
- View Car Specifications
- View Vendor Information
- View Pickup Location
- View Rental Price Per Day
- View Security Deposit
- View Available Dates
- View Customer Reviews
- View Car Ratings
- Search Cars by Location
- Search Cars by Brand
- Search Cars by Model
- Search Cars by Category
- Filter by Price Range
- Filter by Fuel Type
- Filter by Transmission
- Filter by Seating Capacity
- Filter by Car Type
- Filter by Availability
- Sort by Price Low to High
- Sort by Price High to Low
- Sort by Rating
- Sort by Newest Cars
- Pagination

## E. Wishlist / Favourite Cars
- Add Car to Wishlist
- Remove Car from Wishlist
- View Wishlist
- View Wishlist Car Details
- Check Wishlist Car Availability

## F. Car Booking Management
- Select Car
- Select Pickup Location
- Select Pickup Date
- Select Pickup Time
- Select Return Date
- Select Return Time
- Check Car Availability
- Calculate Rental Duration
- Calculate Rental Amount
- Calculate Security Deposit
- Calculate Taxes
- Apply Coupon
- View Booking Price Breakdown
- Confirm Booking
- Generate Booking Number
- View Booking Confirmation
- View Booking Details
- View Upcoming Bookings
- View Active Bookings
- View Past Bookings
- View Cancelled Bookings
- Cancel Booking
- Request Booking Reschedule
- View Reschedule Status
- Download Booking Invoice

## G. Payment Management
- Online Payment through Razorpay
- Pay Rental Amount
- Pay Security Deposit
- Payment Verification
- Payment Success
- Payment Failure
- Payment Retry
- View Payment History
- View Payment Details
- Download Payment Receipt
- View Refund Status
- View Refund History
- Security Deposit Refund Status

## H. Booking Tracking
- Booking Pending
- Booking Confirmed
- Car Ready for Pickup
- Pickup Verification
- Car Handover Confirmation
- Booking Active
- Return Request
- Car Inspection
- Booking Completed
- View Booking Timeline

## I. Cancellation & Refund
- Cancel Booking
- View Cancellation Policy
- View Cancellation Charges
- Request Refund
- View Refund Amount
- View Refund Status
- View Refund Transaction ID
- View Refund History

## J. Reviews & Ratings
- Add Car Review
- Rate Car
- Rate Vendor
- Write Review
- Upload Review Images
- Edit Review
- Delete Review
- View My Reviews
- View Vendor Reply
- Report Inappropriate Review

## K. Notifications
- Registration Confirmation
- Email Verification
- Booking Confirmation
- Payment Confirmation
- Payment Failure
- Booking Cancellation
- Reschedule Updates
- Pickup Reminder
- Return Reminder
- Refund Updates
- Review Reminder
- Promotional Notifications
- Read Notification
- Delete Notification
- Notification Preferences

## L. Customer Support
- Create Support Ticket
- Select Support Category
- Booking Related Complaint
- Payment Related Complaint
- Car Related Complaint
- Vendor Related Complaint
- Upload Complaint Images
- View Ticket Status
- Reply to Support Ticket
- View Support History
- Close Support Ticket

## M. User Account & Security
- View Login Sessions
- Logout from All Devices
- Account Status
- Report Suspicious Activity
- Privacy Settings
- Communication Preferences

---

# 2. VENDOR PANEL

## A. Vendor Registration & Authentication
- Vendor Registration
- Vendor Login
- Vendor Logout
- Email Verification through OTP
- Mobile Verification through OTP
- Forgot Password
- Verify OTP
- Reset Password
- Resend OTP
- Change Password
- JWT Authentication
- Refresh Token Management
- Vendor Account Status
- Admin Approval Required
- Blocked Vendor Cannot Login
- Rejected Vendor Cannot List Cars
- Account Deactivation Request

## B. Vendor Business Profile
- View Business Profile
- Update Business Name
- Owner Name
- Email Address
- Mobile Number
- Business Type
- Business Description
- Business Logo
- Business Address
- City
- State
- District
- Pincode
- GST Number (Optional, as applicable)
- PAN Details
- Business Registration Documents
- Bank Account Details
- Upload Bank Proof
- View Verification Status
- Update Rejected Documents

## C. Vendor Dashboard
- Total Cars
- Approved Cars
- Pending Cars
- Rejected Cars
- Active Cars
- Unavailable Cars
- Total Bookings
- Pending Bookings
- Confirmed Bookings
- Active Bookings
- Completed Bookings
- Cancelled Bookings
- Total Earnings
- Today's Earnings
- Monthly Earnings
- Pending Earnings
- Available Balance
- Platform Commission
- Recent Bookings
- Recent Transactions
- Earnings Chart
- Booking Statistics

## D. Car Management
- Add New Car
- Upload Multiple Car Images
- Upload Car Documents
- Car Brand
- Car Model
- Manufacturing Year
- Registration Number
- Car Category
- Fuel Type
- Transmission Type
- Engine Capacity
- Seating Capacity
- Mileage
- Color
- Price Per Hour (Optional)
- Price Per Day
- Extra Hour Charges
- Security Deposit
- Minimum Booking Duration
- Maximum Booking Duration
- Car Description
- Car Features
- Pickup Location
- City
- State
- Pincode
- Insurance Details
- Insurance Expiry Date
- Registration Certificate
- Pollution Certificate
- Permit Details (If Applicable)
- Edit Car Details
- Update Car Images
- Delete Car
- View All My Cars
- View Car Details
- View Car Approval Status
- View Rejection Reason
- Resubmit Rejected Car
- Temporarily Disable Car

## E. Car Availability Management
- Set Car Available
- Set Car Unavailable
- Set Maintenance Mode
- Block Specific Dates
- Block Date Range
- View Availability Calendar
- View Booked Dates
- View Pending Booking Holds
- View Maintenance Dates
- Update Availability
- Prevent Double Booking
- View Upcoming Car Reservations

## F. Booking Management
- View All Bookings
- View New Booking Requests
- View Booking Details
- Accept Booking
- Reject Booking
- View Customer Details
- View Customer Driving License Verification
- View Pickup Date
- View Return Date
- View Payment Status
- View Booking Amount
- View Security Deposit
- Request Booking Reschedule
- Approve Customer Reschedule Request
- Reject Customer Reschedule Request
- Cancel Booking (According to Policy)
- View Cancellation Reason
- View Booking History
- Download Booking Invoice

## G. Pickup / Handover Management
- View Upcoming Pickups
- Verify Customer Identity
- Verify Driving License
- Verify Customer Booking
- Generate Handover OTP
- Verify Handover OTP
- Upload Vehicle Condition Photos
- Record Starting Odometer
- Record Fuel Level
- Record Existing Damage
- Confirm Car Handover
- Mark Booking as Active

## H. Return / Inspection Management
- View Upcoming Returns
- Receive Return Request
- Verify Return OTP
- Upload Return Condition Photos
- Record Ending Odometer
- Record Fuel Level
- Check Vehicle Damage
- Record Late Return
- Calculate Extra Charges
- Calculate Damage Charges
- Submit Inspection Report
- Confirm Vehicle Return
- Complete Booking
- Report Customer Dispute

## I. Customer Management
- View Booking Customers
- View Customer Profile
- View Customer Booking History
- View Customer Reviews
- View Customer Verification Status
- Report Problematic Customer
- Block Customer from Vendor's Future Bookings (Subject to Platform Policy)

## J. Earnings Management
- View Total Earnings
- View Daily Earnings
- View Weekly Earnings
- View Monthly Earnings
- View Booking-wise Earnings
- View Gross Rental Amount
- View Platform Commission
- View Taxes and Deductions
- View Net Earnings
- View Pending Earnings
- View Available Balance
- View On-Hold Earnings
- View Completed Earnings
- View Transaction History
- Download Earnings Report

## K. Payout Management
- View Available Payout Balance
- Request Payout
- Select Verified Bank Account
- View Payout Requests
- View Payout Status
- View Payout History
- View Payout Details
- Download Payout Receipt
- View Payout Rejection Reason
- Update Bank Details
- Bank Account Verification

## L. Commission Management
- View Platform Commission Percentage
- View Booking-wise Commission
- View Commission Deduction
- View Commission History
- View Net Vendor Amount
- View Commission Invoice

## M. Coupons & Offers (Optional)
- Create Vendor Coupon
- Set Discount Percentage
- Set Maximum Discount
- Set Coupon Expiry
- Set Minimum Booking Amount
- Set Coupon Usage Limit
- Enable/Disable Coupon
- View Coupon Usage
- View Coupon Performance

## N. Reviews & Ratings
- View Car Reviews
- View Vendor Ratings
- Reply to Customer Reviews
- Report Fake Review
- View Average Rating
- View Review History

## O. Reports & Analytics
- Daily Booking Report
- Weekly Booking Report
- Monthly Booking Report
- Car-wise Earnings Report
- Car Utilization Report
- Cancellation Report
- Customer Report
- Payment Report
- Payout Report
- Export CSV / PDF

## P. Vendor Support
- Create Support Ticket
- Booking Complaint
- Payment Complaint
- Payout Complaint
- Technical Complaint
- Upload Supporting Documents
- View Ticket Status
- Reply to Support
- View Support History

## Q. Vendor Notifications
- New Booking Request
- Booking Accepted
- Booking Cancelled
- Customer Reschedule Request
- Payment Received
- Payout Approved
- Payout Rejected
- Car Approved
- Car Rejected
- Document Verification Updates
- New Customer Review
- Support Ticket Updates

---

# 3. ADMIN PANEL

## A. Admin Authentication & Security
- Admin Login
- Admin Logout
- Forgot Password
- Reset Password
- JWT Authentication
- Change Password
- Two-Factor Authentication (Advanced)
- Admin Session Management
- Login Activity
- Admin Role Management
- Permission Management
- Super Admin Access

## B. Admin Dashboard
- Total Registered Users
- Total Registered Vendors
- Approved Vendors
- Pending Vendors
- Blocked Vendors
- Total Cars
- Approved Cars
- Pending Cars
- Rejected Cars
- Total Bookings
- Today's Bookings
- Active Bookings
- Completed Bookings
- Cancelled Bookings
- Total Revenue
- Platform Commission Revenue
- Total Payments
- Pending Payments
- Total Refunds
- Pending Refunds
- Total Vendor Payouts
- Pending Payout Requests
- Monthly Revenue Chart
- Booking Statistics
- Recent Activities
- Recent Bookings

## C. User Management
- View All Users
- View User Details
- Search Users
- Filter Users
- View User Profile
- View User Driving License
- Verify User Documents
- Approve Driving License
- Reject Driving License
- Add Verification Remarks
- Block User
- Unblock User
- Suspend User
- View User Booking History
- View User Payment History
- View User Complaints
- View User Reviews
- Delete/Anonymize User Account (According to Retention Policy)

## D. Vendor Management
- View All Vendors
- View Vendor Details
- Search Vendors
- Filter Vendors
- View Vendor Business Profile
- View Vendor Documents
- Verify Vendor Documents
- Approve Vendor
- Reject Vendor
- Request Additional Documents
- Block Vendor
- Unblock Vendor
- Suspend Vendor
- View Vendor Cars
- View Vendor Bookings
- View Vendor Earnings
- View Vendor Payout History
- View Vendor Complaints
- View Vendor Ratings
- View Vendor Activity History

## E. Car Management
- View All Cars
- View Car Details
- Search Cars
- Filter Cars
- View Car Images
- View Car Documents
- Verify Registration Documents
- Verify Insurance
- Approve Car
- Reject Car
- Request Additional Documents
- Add Rejection Reason
- Block Car
- Unblock Car
- Suspend Car Listing
- Feature Car
- Remove Featured Car
- View Car Booking History
- View Car Reviews
- View Car Reports
- Remove Inappropriate Listing

## F. Booking Management
- View All Bookings
- View Booking Details
- Search by Booking Number
- Filter by Booking Status
- Filter by Date
- Filter by Vendor
- Filter by User
- View Booking Timeline
- View Pickup Details
- View Return Details
- View Payment Details
- View Cancellation Details
- View Reschedule Requests
- Resolve Booking Disputes
- Force Cancel Booking (With Audit Record)
- View Booking History
- Download Booking Reports

## G. Payment Management
- View All Payments
- View Payment Details
- Search Transaction ID
- Filter Successful Payments
- Filter Failed Payments
- View Razorpay Order ID
- View Razorpay Payment ID
- Verify Payment Webhooks
- View Payment Reconciliation
- View Payment History
- Handle Payment Disputes
- Download Payment Reports

## H. Refund Management
- View All Refund Requests
- View Refund Details
- Approve Refund
- Reject Refund (With Reason)
- Process Refund
- View Refund Amount
- View Refund Transaction ID
- View Refund Status
- View Refund History
- Handle Partial Refunds
- Refund Reconciliation

## I. Security Deposit Management
- View All Security Deposits
- View Deposit Details
- View Deposit Payment Status
- View Deposit Refund Requests
- Approve Full Deposit Refund
- Approve Partial Deposit Refund
- Deduct Valid Damage Charges
- Deduct Valid Late Charges
- Record Deduction Reason
- Process Remaining Refund
- View Deposit History

## J. Commission Management
- Set Platform Commission Percentage
- Set Vendor-specific Commission (If Allowed)
- View Total Commission
- View Booking-wise Commission
- View Vendor-wise Commission
- View Commission History
- View Commission Reports
- Configure Commission Rules
- Track Commission Adjustments

## K. Vendor Payout Management
- View All Payout Requests
- View Payout Details
- Approve Payout
- Reject Payout
- Record Rejection Reason
- Process Vendor Payout
- Record Bank Reference Number
- View Payout Status
- View Payout History
- Manage Vendor Settlement
- Reconcile Payout Transactions

## L. Category Management
- Add Car Category
- View Categories
- Edit Category
- Delete Category
- Enable/Disable Category
- Upload Category Image
- Set Category Display Order

## M. Coupon & Offer Management
- Create Platform Coupon
- Edit Coupon
- Delete Coupon
- Set Discount Percentage
- Set Maximum Discount
- Set Minimum Booking Amount
- Set Coupon Expiry
- Set Usage Limit
- Set User-specific Limit
- Enable/Disable Coupon
- View Coupon Usage
- View Coupon Performance

## N. Review & Rating Management
- View All Reviews
- View Review Details
- View Reported Reviews
- Investigate Fake Reviews
- Hide Inappropriate Reviews
- Restore Reviews
- Remove Spam Reviews
- View Rating Statistics
- Manage Review Complaints

## O. Support & Complaint Management
- View All Support Tickets
- Filter Support Tickets
- View Ticket Details
- Assign Ticket to Admin/Support Staff
- Reply to Customer
- Reply to Vendor
- Change Ticket Priority
- Change Ticket Status
- Resolve Ticket
- Reopen Ticket
- View Complaint History
- Escalate Disputes

## P. Website / CMS Management
- Manage Homepage Banners
- Manage Promotional Sections
- Manage Featured Cars
- Manage Featured Vendors
- Manage FAQs
- Manage Terms & Conditions
- Manage Privacy Policy
- Manage Cancellation Policy
- Manage About Us
- Manage Contact Information
- Manage Footer Content

## Q. Notification Management
- Send Notification to All Users
- Send Notification to Selected Users
- Send Notification to Vendors
- Send Notification to Selected Vendors
- Send Email Notifications
- Send Promotional Notifications
- Booking-related Notifications
- Payment-related Notifications
- Vendor-related Notifications
- Notification History

## R. Reports & Analytics
- Total Revenue Report
- Platform Commission Report
- Vendor Earnings Report
- Booking Report
- Cancellation Report
- Refund Report
- Payout Report
- User Registration Report
- Vendor Registration Report
- Car Listing Report
- Car Utilization Report
- Coupon Usage Report
- Export CSV
- Export PDF
- Date-wise Analytics

## S. Admin Activity & Audit Logs
- View Admin Activity
- View User Activity
- View Vendor Activity
- Track Approval Actions
- Track Rejection Actions
- Track Refund Actions
- Track Payout Actions
- Track Commission Changes
- Track Account Blocking
- Track Sensitive Data Changes
- Record Admin ID, Timestamp and Action

## T. Platform Settings
- Website Settings
- Currency Settings
- Tax Configuration
- Commission Configuration
- Booking Configuration
- Cancellation Configuration
- Security Deposit Configuration
- Minimum Booking Duration
- Maximum Booking Duration
- Payment Gateway Settings
- Email Settings
- SMS Settings
- Maintenance Mode
- Platform Contact Details

---

# 4. COMMON REAL-WORLD BUSINESS WORKFLOWS

## A. Vendor Approval Workflow
1. Vendor registers.
2. Vendor verifies email and mobile.
3. Vendor submits business documents.
4. Admin reviews documents.
5. Admin approves or rejects vendor.
6. Approved vendor can list cars.
7. Rejected vendor can correct documents and resubmit.
8. Blocked vendor cannot access restricted vendor services.

## B. Car Approval Workflow
1. Vendor adds a car.
2. Vendor uploads car images and documents.
3. Car status becomes Pending.
4. Admin checks car details and documents.
5. Admin approves or rejects car.
6. Only approved and available cars appear to users.
7. Vendor can update rejected car and resubmit.
8. Important changes may require re-approval.

## C. Booking Workflow
1. User searches for a car.
2. User selects pickup and return dates.
3. System checks availability.
4. User selects a car.
5. System calculates rental amount, taxes, deposit and fees.
6. User submits booking request.
7. System temporarily holds the car.
8. Payment is processed according to booking policy.
9. Vendor accepts or rejects booking if vendor approval is required.
10. Booking is confirmed only after all required conditions are satisfied.
11. User receives booking confirmation.
12. Vendor prepares car for pickup.
13. Identity and license are checked.
14. Handover OTP and vehicle condition report are recorded.
15. Booking becomes Active.
16. Car is returned and inspected.
17. Extra charges, if valid, are calculated.
18. Booking becomes Completed.
19. Security deposit is refunded or adjusted according to policy.
20. User can submit a review.

## D. Payment Workflow
1. User initiates payment.
2. Backend creates Razorpay order.
3. User completes payment.
4. Backend verifies payment signature.
5. Webhook confirms payment event.
6. Payment status is updated.
7. Booking status is updated according to the booking workflow.
8. Transaction is recorded.
9. Duplicate payment events are handled idempotently.

## E. Cancellation & Refund Workflow
1. User or vendor requests cancellation.
2. System checks cancellation policy.
3. Cancellation charges are calculated.
4. Admin or system authorizes refund as per policy.
5. Refund is initiated through payment gateway.
6. Refund status is tracked.
7. User receives notification.
8. Car availability is released when safe to do so.

## F. Vendor Earnings Workflow
1. Booking is completed.
2. Rental revenue is calculated.
3. Applicable taxes, fees and deductions are recorded.
4. Platform commission is calculated.
5. Vendor net earnings are credited to pending balance.
6. Earnings become available after the defined settlement/hold period.
7. Vendor requests payout.
8. Admin or automated payout process verifies eligibility.
9. Payout is processed.
10. Ledger and payout history are updated.

## G. Security Deposit Workflow
1. User pays the required security deposit.
2. Deposit is recorded separately from rental revenue.
3. Car handover condition is documented.
4. Car return condition is documented.
5. Vendor submits valid damage or late-return evidence, if applicable.
6. Charges are reviewed according to platform policy.
7. Remaining deposit is refunded.
8. All deductions and refunds are recorded.

---

# 5. DATABASE MODELS

## Core Models
1. User
2. Vendor
3. Admin
4. OTP
5. RefreshToken
6. DrivingLicense
7. VendorDocument
8. BankAccount
9. Car
10. CarCategory
11. CarDocument
12. CarAvailability
13. Booking
14. BookingStatusHistory
15. Payment
16. Refund
17. SecurityDeposit
18. Commission
19. VendorWallet
20. WalletTransaction
21. Payout
22. Review
23. Wishlist
24. Coupon
25. Notification
26. SupportTicket
27. SupportMessage
28. HandoverReport
29. ReturnInspection
30. RescheduleRequest
31. AdminLog
32. PlatformSetting
33. Banner
34. FAQ

**Important:** Har model ko shuru mein banana zaroori nahi. Kuch models ko unke related module ke time add karenge. Financial transactions aur booking history ko properly preserve karenge; normal delete operation se financial records erase nahi karenge.

---

# 6. IMPORTANT BOOKING STATUSES

## Booking Status
- Pending
- AwaitingPayment
- PaymentFailed
- Confirmed
- Rejected
- Cancelled
- ReadyForPickup
- Active
- ReturnRequested
- UnderInspection
- Completed
- Disputed
- Expired

## Vendor Status
- Pending
- Approved
- Rejected
- Blocked
- Suspended

## Car Status
- Draft
- Pending
- Approved
- Rejected
- Blocked
- Unavailable
- Maintenance

## Payment Status
- Created
- Pending
- Successful
- Failed
- Refunded
- PartiallyRefunded

## Refund Status
- Requested
- UnderReview
- Approved
- Processing
- Completed
- Rejected
- Failed

## Payout Status
- Requested
- UnderReview
- Approved
- Processing
- Completed
- Rejected
- Failed

## Driving License Status
- NotSubmitted
- Pending
- Approved
- Rejected
- Expired

---

# 7. BACKEND PROJECT STRUCTURE

backend/
- config/
  - db.js
  - cloudinary.js
  - razorpay.js
  - mail.js
- models/
- controllers/
- routes/
- middleware/
- services/
- validators/
- utils/
- constants/
- templates/
- uploads/ (temporary files only, if required)
- tests/
- server.js
- .env
- .gitignore
- package.json

## Backend Architecture
- Node.js
- Express.js
- MongoDB
- Mongoose
- MVC Architecture
- Service Layer
- JWT Authentication
- bcrypt Password Hashing
- Multer
- Cloudinary
- Nodemailer
- Razorpay
- PDFKit
- Zod/Joi Validation
- Helmet
- Rate Limiting
- Centralized Error Handling

---

# 8. SECURITY & REAL-WORLD RULES

1. User, Vendor and Admin authentication must remain separate.
2. Passwords must always be hashed.
3. OTP must expire and must not be stored as plain text.
4. Protected APIs must verify JWT.
5. Vendor can access only their own cars and bookings.
6. User can access only their own profile and bookings.
7. Admin permissions must be checked server-side.
8. Only approved vendors can list cars.
9. Only approved cars can be shown to customers.
10. Car availability must be checked on the backend.
11. Prevent overlapping bookings and double booking.
12. Use database transactions or safe atomic operations for critical booking/payment flows.
13. Verify Razorpay signatures and webhooks.
14. Prevent duplicate payment processing.
15. Never trust prices or commission amounts sent by the frontend.
16. Keep an immutable financial transaction history.
17. Validate uploaded files and restrict file types and sizes.
18. Use pagination for large lists.
19. Add search, filtering and sorting at database level.
20. Use rate limiting on login, OTP and sensitive endpoints.
21. Keep secrets inside environment variables.
22. Record important admin actions in audit logs.
23. Protect personal documents and bank details.
24. Apply applicable privacy, tax and legal requirements.

---

# 9. DEVELOPMENT ROADMAP

## Phase 1 – Backend Foundation
- Project Setup
- Install Dependencies
- Express Server
- MongoDB Connection
- Environment Variables
- Cloudinary Configuration
- Nodemailer Configuration
- Razorpay Configuration
- Central Error Handling

## Phase 2 – Database Models
- User Model
- Vendor Model
- Admin Model
- OTP Model
- Refresh Token Model
- Car Model
- Booking Model
- Remaining models as needed

## Phase 3 – Authentication
- User Authentication
- Vendor Authentication
- Admin Authentication
- OTP Verification
- Forgot Password
- Reset Password
- JWT Middleware
- Role and Status Middleware

## Phase 4 – Admin Management
- Dashboard
- User Management
- Vendor Management
- Vendor Approval
- Car Approval
- Category Management

## Phase 5 – Vendor Management
- Vendor Profile
- Business Documents
- Bank Details
- Car CRUD
- Car Images
- Car Documents
- Car Availability

## Phase 6 – User Management
- User Profile
- Driving License
- Car Browsing
- Search and Filters
- Car Details
- Wishlist

## Phase 7 – Booking Management
- Availability Check
- Price Calculation
- Booking Creation
- Booking Acceptance
- Booking Rejection
- Reschedule
- Cancellation
- Booking History

## Phase 8 – Payment Management
- Razorpay Order
- Payment Verification
- Webhooks
- Refunds
- Security Deposit
- Transaction Records

## Phase 9 – Pickup and Return
- Pickup Verification
- Handover OTP
- Handover Report
- Return Inspection
- Damage Charges
- Booking Completion

## Phase 10 – Vendor Finance
- Earnings
- Commission
- Wallet Ledger
- Payout Requests
- Admin Payout Approval
- Settlement Reports

## Phase 11 – Other Features
- Reviews
- Notifications
- Coupons
- Support Tickets
- Reports
- Analytics
- CMS

## Phase 12 – Frontend Development
- User Website
- Vendor Dashboard
- Admin Dashboard
- Responsive UI
- API Integration
- Authentication State
- Protected Routes

## Phase 13 – Final Testing & Deployment
- API Testing
- Authorization Testing
- Booking Conflict Testing
- Payment Testing
- Refund Testing
- Security Testing
- Responsive Testing
- GitHub
- Deployment
- Production Environment Setup

---

# 10. OUR DEVELOPMENT RULES

1. Backend development will start first.
2. We will complete one module at a time.
3. Every module will include Model, Controller, Route and Middleware wherever required.
4. I will explain the logic in simple Hinglish.
5. You will paste the code in VS Code.
6. We will test every API in Postman.
7. We will solve errors before moving ahead.
8. We will reuse the same authentication and middleware patterns wherever appropriate.
9. We will not unnecessarily change working code.
10. Frontend development will begin after the required backend modules are ready.
11. We will use real-world validation, authorization and error handling.
12. We will not add advanced features before the core booking and payment system is stable.

**Final Goal:** A complete production-oriented Multi-Vendor Self-Drive Car Rental Platform with User, Vendor and Admin panels.