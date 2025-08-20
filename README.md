# E-Commerce Server API Documentation

A robust Node.js/Express server for an e-commerce platform with user authentication, product management, and email verification.

## 🚀 Features

- **User Authentication**: Registration, login with JWT tokens
- **Product Management**: Browse products, get product details
- **Email Verification**: Automatic verification emails for new users
- **Data Validation**: Zod schema validation for all inputs
- **Error Handling**: Centralized error handling with consistent response format
- **Security**: Password hashing with Argon2, JWT authentication

## 🛠️ Tech Stack

- **Runtime**: Node.js with ES modules
- **Framework**: Express.js 5.x
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: Argon2
- **Validation**: Zod schemas
- **Email**: Nodemailer
- **Development**: Nodemon for hot reloading

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB database
- SMTP server for email verification

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd server
   ```

2. **Install dependencies**
```bash
npm install
```

3. **Environment Setup**
   Create a `.env` file in the root directory:
```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/ecommerce
   JWT_SECRET=your_jwt_secret_here
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
   SMTP_USER=your_email@gmail.com
   SMTP_PASS=your_app_password
   ```

4. **Run the server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm run build
   npm start
   ```

## 🌐 API Endpoints

### Base URL
```
http://localhost:3000/api/v1
```

### 1. Authentication Routes (`/user`)

#### Register User
- **Endpoint**: `POST /user/register`
- **Description**: Create a new user account
- **Request Body**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
    "password": "SecurePass123!",
    "confirmPassword": "SecurePass123!",
    "phone": "1234567890"
  }
  ```
- **Response** (Success - 201):
  ```json
  {
    "success": true,
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    },
    "message": "User registered successfully."
  }
  ```
- **Response** (Error - 409):
  ```json
  {
    "success": false,
    "message": "Email already registered."
  }
  ```

#### Login User
- **Endpoint**: `POST /user/login`
- **Description**: Authenticate existing user
- **Request Body**:
```json
{
  "email": "john@example.com",
    "password": "SecurePass123!"
  }
  ```
- **Response** (Success - 200):
  ```json
  {
    "success": true,
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    },
    "message": "User Login successfully."
  }
  ```
- **Response** (Error - 401):
  ```json
  {
    "success": false,
    "message": "Invalid credentials."
  }
  ```

#### Verify Email
- **Endpoint**: `GET /user/verify-email`
- **Description**: Verify user's email address using token from email
- **Query Parameters**: `token` - JWT token received via email
- **Response** (Success - 200):
  ```json
  {
    "success": true,
    "data": {
      "user": {
        "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
        "name": "John Doe",
        "email": "john@example.com",
        "isEmailVerified": true,
        "role": "user"
      }
    },
    "message": "Email verified successfully."
  }
  ```
- **Response** (Error - 400):
  ```json
  {
    "success": false,
    "message": "Invalid or expired token"
  }
  ```

#### Resend Verification Email
- **Endpoint**: `POST /user/resend-verification`
- **Description**: Resend email verification link to user
- **Request Body**:
```json
{
  "email": "john@example.com"
}
```
- **Response** (Success - 200):
  ```json
  {
    "success": true,
    "message": "Verification email sent successfully."
  }
  ```
- **Response** (Error - 400):
  ```json
  {
    "success": false,
    "message": "Email is already verified."
  }
  ```

#### Request Password Reset
- **Endpoint**: `POST /user/forgot-password`
- **Description**: Send password reset email to user
- **Request Body**:
```json
{
  "email": "john@example.com"
}
```
- **Response** (Success - 200):
  ```json
  {
    "success": true,
    "message": "Password reset email sent successfully."
  }
  ```
- **Response** (Error - 404):
  ```json
  {
    "success": false,
    "message": "User not found with this email."
  }
  ```

#### Reset Password
- **Endpoint**: `POST /user/reset-password`
- **Description**: Reset user password using token from email
- **Request Body**:
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "newPassword": "NewSecurePass123!",
    "confirmPassword": "NewSecurePass123!"
  }
  ```
- **Response** (Success - 200):
  ```json
  {
    "success": true,
    "message": "Password reset successfully."
  }
  ```
- **Response** (Error - 400):
  ```json
  {
    "success": false,
    "message": "Invalid or expired token"
  }
  ```

### 2. Product Routes (`/products`)

#### Get All Products
- **Endpoint**: `GET /products`
- **Description**: Retrieve all available products
- **Response** (Success - 200):
  ```json
  {
    "success": true,
    "data": {
      "products": [
        {
          "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
          "name": "Wireless Headphones",
          "description": "High-quality wireless headphones with noise cancellation",
          "price": 199.99,
          "mrp": 249.99,
          "discountPercent": 20,
          "stock": 50,
          "category": "Electronics",
          "brand": "AudioTech",
          "images": [
            {
              "url": "https://example.com/headphones.jpg",
              "altText": "Wireless Headphones"
            }
          ],
          "ratings": {
            "average": 4.5,
            "count": 128
          },
          "isActive": true,
          "featured": true,
          "createdAt": "2024-01-15T10:30:00.000Z",
          "updatedAt": "2024-01-15T10:30:00.000Z"
        }
      ]
    }
  }
  ```

#### Get Product by ID
- **Endpoint**: `GET /products/:id`
- **Description**: Retrieve a specific product by its ID
- **Parameters**: `id` - Product MongoDB ObjectId
- **Response** (Success - 200):
  ```json
  {
    "success": true,
    "data": {
      "product": {
        "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
        "name": "Wireless Headphones",
        "description": "High-quality wireless headphones with noise cancellation",
        "sku": "WH001",
        "price": 199.99,
        "mrp": 249.99,
        "discountPercent": 20,
        "stock": 50,
        "isInStock": true,
        "category": "Electronics",
        "subcategory": "Audio",
        "brand": "AudioTech",
        "sizes": ["One Size"],
        "colors": ["Black", "White"],
        "images": [
          {
            "url": "https://example.com/headphones.jpg",
            "altText": "Wireless Headphones"
          }
        ],
        "specifications": [
          {
            "key": "Battery Life",
            "value": "30 hours"
          },
          {
            "key": "Connectivity",
            "value": "Bluetooth 5.0"
          }
        ],
        "vendor": {
          "name": "AudioTech Inc",
          "image": "https://example.com/vendor-logo.jpg",
          "products": 150,
          "sales": 5000
        },
        "ratings": {
          "average": 4.5,
          "count": 128
        },
        "reviews": [
          {
            "user": "John Doe",
            "image": "https://example.com/user-avatar.jpg",
            "comment": "Excellent sound quality!",
            "rating": 5
          }
        ],
        "tags": ["wireless", "noise-cancelling", "bluetooth"],
        "isActive": true,
        "featured": true,
        "liveVisitors": 12,
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T10:30:00.000Z"
      }
    }
  }
  ```
- **Response** (Error - 404):
  ```json
  {
    "success": false,
    "message": "Product not found."
  }
  ```

### 3. General Routes

#### Welcome Route
- **Endpoint**: `GET /`
- **Description**: Server welcome message
- **Response** (200):
```json
{
    "message": "Welcome to Project"
  }
  ```

## 📊 Response Format

### Success Response
All successful API calls follow this format:
```json
{
  "success": true,
  "data": {
    // Response data here
  },
  "message": "Optional success message"
}
```

### Error Response
All error responses follow this format:
```json
{
  "success": false,
  "message": "Error description",
  "details": "Optional additional error details"
}
```

## 🔐 Authentication

### JWT Token Format
The server uses JWT tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

### Token Payload
```json
{
  "id": "user_mongodb_id",
  "email": "user@example.com",
  "role": "user",
  "isEmailVerified": false
}
```

## ✅ Data Validation

### User Registration Requirements
- **name**: Minimum 6 characters
- **email**: Valid email format
- **password**: Minimum 8 characters, must contain:
  - At least one uppercase letter
  - At least one lowercase letter
  - At least one number
  - At least one special character
- **confirmPassword**: Must match password
- **phone**: Optional, minimum 10 characters if provided

### User Login Requirements
- **email**: Valid email format
- **password**: Minimum 8 characters

## 🗄️ Database Models

### User Schema
```javascript
{
  name: String (required, 2-50 chars),
  email: String (required, unique, lowercase),
  password: String (required, min 6 chars),
  role: String (enum: "user", "admin", default: "user"),
  isEmailVerified: Boolean (default: false),
  phone: String (optional),
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  timestamps: true
}
```

### Product Schema
```javascript
{
  name: String (required, max 200 chars),
  description: String (required),
  sku: String (unique, uppercase),
  price: Number (required, min 0),
  mrp: Number (min 0),
  discountPercent: Number (0-100),
  stock: Number (required, min 0),
  category: String (required),
  subcategory: String,
  brand: String,
  sizes: [String],
  colors: [String],
  images: [{ url: String, altText: String }],
  specifications: [{ key: String, value: String }],
  vendor: {
    name: String,
    image: String,
    products: Number,
    sales: Number,
    phone: String,
    email: String,
    address: String,
    about: String
  },
  ratings: { average: Number, count: Number },
  reviews: [{ user: String, image: String, comment: String, rating: Number }],
  tags: [String],
  isActive: Boolean (default: true),
  featured: Boolean (default: false),
  timestamps: true
}
```

## 🚨 Error Handling

The server implements centralized error handling with the following HTTP status codes:

- **200**: OK - Request successful
- **201**: Created - Resource created successfully
- **400**: Bad Request - Invalid input data
- **401**: Unauthorized - Authentication required
- **404**: Not Found - Resource not found
- **409**: Conflict - Resource already exists
- **500**: Internal Server Error - Server error

## 📧 Email Verification

New users automatically receive verification emails. The system handles:
- Email sending via SMTP
- Graceful fallback if email sending fails
- User-friendly error messages

## 🔒 Security Features

- **Password Hashing**: Argon2 algorithm for secure password storage
- **JWT Tokens**: Secure authentication without server-side sessions
- **Input Validation**: Zod schemas prevent malicious input
- **Error Sanitization**: No sensitive data leaked in production errors

## 🧪 Testing

To test the API endpoints, you can use tools like:
- Postman
- Insomnia
- cURL
- Thunder Client (VS Code extension)

## 📝 Example Usage

### Frontend Integration Example

```javascript
// Register user
const registerUser = async (userData) => {
  try {
    const response = await fetch('http://localhost:3000/api/v1/user/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData)
    });
    
    const result = await response.json();
    
    if (result.success) {
      // Store token
      localStorage.setItem('token', result.data.token);
      return result.data;
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    console.error('Registration failed:', error);
    throw error;
  }
};

// Get products with authentication
const getProducts = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch('http://localhost:3000/api/v1/products', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const result = await response.json();
    
    if (result.success) {
      return result.data.products;
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    console.error('Failed to fetch products:', error);
    throw error;
  }
};
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions, please open an issue in the repository or contact the development team.

---

**Note**: This API is designed for e-commerce applications and includes features like product management, user authentication, and email verification. Make sure to implement proper frontend validation and error handling to provide a smooth user experience.