-- Run once on an empty PostgreSQL database with psql -v ON_ERROR_STOP=1 -f database/schema.sql
BEGIN;

CREATE TABLE public."user" (
  "id" text PRIMARY KEY,
  "name" text NOT NULL,
  "email" text NOT NULL UNIQUE,
  "emailVerified" boolean NOT NULL DEFAULT false,
  "image" text,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  "username" text UNIQUE,
  "collectionPublic" boolean NOT NULL DEFAULT false
);

CREATE TABLE public."session" (
  "id" text PRIMARY KEY,
  "expiresAt" timestamptz NOT NULL,
  "token" text NOT NULL UNIQUE,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  "ipAddress" text,
  "userAgent" text,
  "userId" text NOT NULL REFERENCES public."user" ("id") ON DELETE CASCADE
);

CREATE INDEX "session_userId_idx" ON public."session" ("userId");

CREATE TABLE public."account" (
  "id" text PRIMARY KEY,
  "accountId" text NOT NULL,
  "providerId" text NOT NULL,
  "userId" text NOT NULL REFERENCES public."user" ("id") ON DELETE CASCADE,
  "accessToken" text,
  "refreshToken" text,
  "idToken" text,
  "accessTokenExpiresAt" timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  "scope" text,
  "password" text,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX "account_userId_idx" ON public."account" ("userId");

CREATE TABLE public."verification" (
  "id" text PRIMARY KEY,
  "identifier" text NOT NULL,
  "value" text NOT NULL,
  "expiresAt" timestamptz NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX "verification_identifier_idx" ON public."verification" ("identifier");

CREATE TABLE public."passkey" (
  "id" text PRIMARY KEY,
  "name" text,
  "publicKey" text NOT NULL,
  "userId" text NOT NULL REFERENCES public."user" ("id") ON DELETE CASCADE,
  "credentialID" text NOT NULL,
  "counter" integer NOT NULL,
  "deviceType" text NOT NULL,
  "backedUp" boolean NOT NULL,
  "transports" text,
  "createdAt" timestamptz,
  "aaguid" text
);

CREATE INDEX "passkey_userId_idx" ON public."passkey" ("userId");

CREATE INDEX "passkey_credentialID_idx" ON public."passkey" ("credentialID");

CREATE TABLE public."collectionItems" (
  "userId" text NOT NULL REFERENCES public."user" ("id") ON DELETE CASCADE,
  "sku" text NOT NULL,
  "status" text NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("userId", "sku")
);

CREATE TABLE public."userDevices" (
  "userId" text NOT NULL REFERENCES public."user" ("id") ON DELETE CASCADE,
  "deviceId" text NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("userId", "deviceId")
);

COMMIT;
