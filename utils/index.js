import argon2 from "argon2";
import jwt from "jsonwebtoken";
import "dotenv/config";

const Jwt_Secret = process.env.JWT_SECRET;

const hashedString = async (plainString) => await argon2.hash(plainString);

const verifyHashedString = async (hashString, plainString) =>
  await argon2.verify(hashString, plainString);

const generateToken = (data, expiresIn = "15m") =>
  jwt.sign(data, Jwt_Secret, { expiresIn });

const verifyToken = (token) => jwt.verify(token, Jwt_Secret);

export { hashedString, verifyHashedString, generateToken, verifyToken };
