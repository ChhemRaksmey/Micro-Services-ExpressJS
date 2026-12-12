# Express microservices

This workspace uses npm workspaces so dependencies and shared packages are installed once at the repository root.

## Structure

```text
apps/
  gateway/       Public API gateway
  services/
    v1.0.1/
      auth/        Authentication service
      user/        User service
      files-upload/ File upload service
packages/
  common/        Express middleware and server helpers
  config/        Shared environment and configuration loader
  database/      Shared PostgreSQL connection and entities
```

The gateway automatically discovers every `apps/services/<version>/<service>/service.json` file. The gateway route is generated from the folder names:

```text
/v1.0.1/auth
/v1.0.1/users
/v1.0.1/files
```

To add another version or service, create a folder and a `service.json` file:

```json
{
  "name": "@app/v1.0.2-user",
  "basePath": "/users",
  "port": 3012,
  "portEnv": "USER_V1_0_2_PORT"
}
```

The gateway automatically exposes it at `/v1.0.2/users`. No gateway configuration or route registration is required.

## Setup

```powershell
Copy-Item packages/config/config.example.json packages/config/config.json
npm install
```

The repository includes a shared `packages/config/config.json` for database, service ports, session duration, and file storage. Copy `config.example.json` to `config.json`, then replace the example values.

```json
{
  "database": {
    "host": "localhost",
    "port": 5432,
    "name": "db_express_js",
    "username": "postgres",
    "password": "replace-with-password",
    "ssl": false
  },
  "sessionTtlMinutes": 5,
  "ports": {
    "gateway": 3000,
    "auth": 3001,
    "user": 3002,
    "file": 3003
  },
  "remoteServices": {},
  "files": {
    "storageDir": "uploads",
    "maxSizeMB": 5
  }
}
```

### Run a service on another server

Add a `remoteServices` entry keyed by the service's `portKey`:

```json
{
  "remoteServices": {
    "sys-user": {
      "name": "@app/v1.0.1-sys-user",
      "route": "/v1.0.1/sys-user",
      "host": "10.0.0.25",
      "port": 9001
    }
  }
}
```

When this entry exists:

- `npm run start` does not start `sys-user` from `apps/services`.
- The gateway proxies `/v1.0.1/sys-user` to `http://10.0.0.25:9001`.
- The remote server must run that service and expose the same port.
- The local `apps/services` folder may remain in the repository, but it is ignored by the startup script for that service.
- Use `remoteServices: {}` to run every service locally.

The route is stripped at its parent prefix before forwarding. For example, `/v1.0.1/sys-user` forwards `/sys-user` to the remote service. A direct route such as `/auth` is forwarded without stripping.

`packages/config/config.json` is ignored by Git. `.env` is only used for runtime flags such as `NODE_ENV` and `LOG_LEVEL`.

The user service uses PostgreSQL. Create the database before starting the services:

```sql
CREATE DATABASE db_express_js;
```

Create the existing user table before starting the services:

```sql
CREATE TABLE IF NOT EXISTS sys_user (
  id_user CHARACTER VARYING(35) PRIMARY KEY,
  signon_name CHARACTER VARYING(50) NOT NULL UNIQUE,
  full_name CHARACTER VARYING(50) NOT NULL,
  user_password TEXT NOT NULL
);
```

The authentication service creates `user_session` automatically. It stores only a SHA-256 hash of each access token. Existing plaintext passwords are upgraded to bcrypt after the first successful login.

The CRUD `User` entity and repository are defined in [packages/database/src/models/user.js](/C:/Users/raksmey.chhem/Desktop/expressjs-mircroservice/packages/database/src/models/user.js). It reads and writes the `sys_user` table directly; passwords are never returned by CRUD responses.

## Run

```powershell
npm run dev
```

The services are available at:

- Gateway: `http://127.0.0.1:3000`
- Auth: `http://127.0.0.1:3001`
- User: `http://127.0.0.1:3002`
- File: `http://127.0.0.1:3003`
- Swagger UI: `http://127.0.0.1:3000/api-documents`

The Swagger UI is served by the gateway and starts automatically with
`npm run dev` and `npm run start`.

## API endpoints

Use the gateway URL for client requests. The service URLs are intended for direct service access and debugging.

| Method | Endpoint | Description | Request body | Success response |
| --- | --- | --- | --- | --- |
| `GET` | `/health` | Check the gateway status. | None | `{"status":"ok","service":"gateway"}` |
| `GET` | `/v1.0.1/users` | Get all users. Requires bearer token. | None | Array of user objects |
| `GET` | `/v1.0.1/users/{id}` | Get one user by ID. Requires bearer token. | None | A user object |
| `POST` | `/v1.0.1/users` | Create a `sys_user`. Requires bearer token. | `{"signonName":"ada","fullName":"Ada Lovelace","password":"secret123"}` | Created user object |
| `PUT` | `/v1.0.1/users/{id}` | Update a `sys_user`. Requires bearer token. | `{"fullName":"Ada Byron","password":"new-secret123"}` | Updated user object |
| `DELETE` | `/v1.0.1/users/{id}` | Delete a user. Requires bearer token. | None | HTTP `204` with no body |
| `POST` | `/v1.0.1/auth/users` | Create a `sys_user` account. | `{"signonName":"ada","fullName":"Ada Lovelace","password":"secret123"}` | Created account details |
| `POST` | `/v1.0.1/auth/login` | Sign in with `authentication: signon_name|user_password`. | None | Access token and user details |
| `GET` | `/v1.0.1/auth/session` | Validate the current bearer token. | None | Current session user |
| `POST` | `/v1.0.1/auth/logout` | Invalidate the current bearer token. | None | HTTP `204` with no body |
| `POST` | `/v1.0.1/files/upload` | Upload up to 10 files. | Multipart form field named `files` | Uploaded file metadata |
| `GET` | `/v1.0.1/files/{filename}` | Download an uploaded file. | None | File content |

The auth and user services also expose their own health endpoints:

| Method | Endpoint | Description | Success response |
| --- | --- | --- | --- |
| `GET` | `http://127.0.0.1:3001/health` | Check the auth service status. | `{"status":"ok","service":"auth"}` |
| `GET` | `http://127.0.0.1:3002/health` | Check the user service status. | `{"status":"ok","service":"user"}` |
| `GET` | `http://127.0.0.1:3003/health` | Check the file service status. | `{"status":"ok","service":"file"}` |

## How to use the endpoints

### Check the gateway

```powershell
Invoke-RestMethod -Method Get -Uri http://127.0.0.1:3000/health
```

Response:

```json
{
  "status": "ok",
  "service": "gateway"
}
```

### Get users

```powershell
curl.exe --request GET `
  --url http://127.0.0.1:3000/v1.0.1/users `
  --header "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

Response:

```json
[
  {
    "id": 1,
    "name": "Ada Lovelace"
  },
  {
    "id": 2,
    "name": "Grace Hopper"
  }
]
```

### Create a `sys_user` account

```powershell
curl.exe --request POST `
  --url http://127.0.0.1:3000/v1.0.1/auth/users `
  --header "Content-Type: application/json" `
  --data '{\"signonName\":\"ada\",\"fullName\":\"Ada Lovelace\",\"password\":\"secret123\"}'
```

Response:

```json
{
  "idUser": "generated-32-character-id",
  "signonName": "ada",
  "fullName": "Ada Lovelace"
}
```

The password is stored as a bcrypt hash. The signon name must be unique, and the password must contain at least 8 characters.

### Create a `sys_user` through the protected CRUD endpoint

```powershell
curl.exe --request POST `
  --url http://127.0.0.1:3000/v1.0.1/users `
  --header "Authorization: Bearer YOUR_ACCESS_TOKEN" `
  --header "Content-Type: application/json" `
  --data '{\"signonName\":\"ada\",\"fullName\":\"Ada Lovelace\",\"password\":\"secret123\"}'
```

Response:

```json
{
  "idUser": "f32edea93dc9df6693bb9c57a942a3d6",
  "signonName": "ada",
  "fullName": "Ada Lovelace"
}
```

### Get one user

```powershell
curl.exe --request GET `
  --url http://127.0.0.1:3000/v1.0.1/users/9e7f5c07-4f6b-4d2f-a424-9e8b84027780 `
  --header "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Update a user

```powershell
curl.exe --request PUT `
  --url http://127.0.0.1:3000/v1.0.1/users/9e7f5c07-4f6b-4d2f-a424-9e8b84027780 `
  --header "Authorization: Bearer YOUR_ACCESS_TOKEN" `
  --header "Content-Type: application/json" `
  --data '{\"fullName\":\"Ada Byron\",\"password\":\"new-secret123\"}'
```

### Delete a user

```powershell
curl.exe --request DELETE `
  --url http://127.0.0.1:3000/v1.0.1/users/9e7f5c07-4f6b-4d2f-a424-9e8b84027780 `
  --header "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

The API returns HTTP `400` for invalid values, HTTP `409` for a duplicate signon name, and HTTP `404` when a user does not exist.

### Log in

```powershell
curl.exe --request POST `
  --url http://127.0.0.1:3000/v1.0.1/auth/login `
  --header "authentication: ada|secret"
```

Response:

```json
{
  "accessToken": "generated-session-token",
  "tokenType": "Bearer",
  "expiresAt": "2026-12-11T11:00:00.000Z",
  "user": {
    "idUser": "user-001",
    "signonName": "ada",
    "fullName": "Ada Lovelace"
  }
}
```

Use the returned `accessToken` in the `Authorization` header:

```powershell
curl.exe --request GET `
  --url http://127.0.0.1:3000/v1.0.1/auth/session `
  --header "Authorization: Bearer generated-session-token"
```

Do not add `Bearer` twice. `accessToken` already contains only the token value:

```text
Correct: Authorization: Bearer VNVnEDpwgz3C1auc6dMttF1tjcp-cdmWG1ZaF4m90m4
Wrong:   Authorization: Bearer Bearer VNVnEDpwgz3C1auc6dMttF1tjcp-cdmWG1ZaF4m90m4
```

When the same user signs in again, the previous active session is invalidated. Only the newest session can access protected endpoints. A missing, expired, or replaced token returns HTTP `401`.

Log out:

```powershell
curl.exe --request POST `
  --url http://127.0.0.1:3000/v1.0.1/auth/logout `
  --header "Authorization: Bearer generated-session-token"
```

### Upload files

Use the multipart form field name `files`. You can add one or more files:

```powershell
curl.exe --request POST `
  --url http://127.0.0.1:3000/v1.0.1/files/upload `
  --form "files=@C:\path\to\document.pdf" `
  --form "files=@C:\path\to\image.png"
```

Response:

```json
{
  "files": [
    {
      "filename": "generated-uuid.pdf",
      "originalName": "document.pdf",
      "mimeType": "application/pdf",
      "size": 12345,
      "url": "/files/generated-uuid.pdf"
    }
  ]
}
```

The file service accepts PDF, JPEG, PNG, and text files. Each file can be up to `5 MB`, and each request can contain up to 10 files. Configure the storage path and size limit in `packages/config/config.json`.

### Download a file

Use the `url` returned by the upload response:

```powershell
curl.exe --output downloaded-file.pdf `
  http://127.0.0.1:3000/v1.0.1/files/generated-uuid.pdf
```

### Check a service directly

```powershell
Invoke-RestMethod -Method Get -Uri http://127.0.0.1:3001/health
Invoke-RestMethod -Method Get -Uri http://127.0.0.1:3002/health
Invoke-RestMethod -Method Get -Uri http://127.0.0.1:3003/health
```

Unknown routes return HTTP `404`. If a downstream service is unavailable, the gateway returns HTTP `502`.

## Call an external API

Services can use the shared `getJson` utility from `@app/common`:

```js
const { getJson, HttpRequestError } = require("@app/common");

async function loadUsers() {
  try {
    return await getJson("https://api.example.com/users", {
      headers: {
        authorization: "Bearer YOUR_TOKEN",
        accept: "application/json"
      },
      timeoutMs: 10_000
    });
  } catch (error) {
    if (error instanceof HttpRequestError) {
      console.error({
        message: error.message,
        status: error.status,
        url: error.url,
        responseBody: error.responseBody
      });
    }

    throw error;
  }
}
```

`getJson` sends a GET request and parses a JSON response. It accepts:

- `headers`: request headers.
- `timeoutMs`: request timeout in milliseconds. The default is `10_000`.
- `signal`: an optional `AbortSignal`.

It throws `HttpRequestError` when the API returns a non-2xx response, returns invalid JSON, or times out. The error includes `status`, `url`, and `responseBody` when available.

## Run one service

```powershell
npm run dev -w @app/v1.0.1-auth
npm run dev -w @app/v1.0.1-user
npm run dev -w @app/v1.0.1-files-upload
npm run dev -w @app/gateway
```

Add new services under `apps/services/<version>/` and shared code under `packages/`.
