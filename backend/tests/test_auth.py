import pytest
from httpx import AsyncClient

pytestmark = pytest.mark.asyncio


async def test_auth_flow(client: AsyncClient):
    # 1. Register a new tenant and user owner
    reg_data = {
        "tenant_name": "Acme Warehouses",
        "email": "owner@acme.com",
        "password": "securepassword123",
        "first_name": "John",
        "last_name": "Doe",
    }
    
    response = await client.post("/api/v1/auth/register", json=reg_data)
    assert response.status_code == 201
    res_json = response.json()
    assert res_json["email"] == "owner@acme.com"
    assert res_json["role"] == "owner"
    assert res_json["status"] == "active"
    assert "id" in res_json
    assert "tenant_id" in res_json

    # Try registering again with the same email (should fail)
    response_fail = await client.post("/api/v1/auth/register", json=reg_data)
    assert response_fail.status_code == 400
    assert response_fail.json()["detail"] == "Email already registered"

    # 2. Login
    login_data = {"email": "owner@acme.com", "password": "securepassword123"}
    response = await client.post("/api/v1/auth/login", json=login_data)
    assert response.status_code == 200
    tokens = response.json()
    assert "access_token" in tokens
    assert "refresh_token" in tokens
    assert tokens["token_type"] == "bearer"
    
    access_token = tokens["access_token"]
    refresh_token = tokens["refresh_token"]

    # 3. Get profile (/users/me) using access token
    headers = {"Authorization": f"Bearer {access_token}"}
    response = await client.get("/api/v1/users/me", headers=headers)
    assert response.status_code == 200
    profile = response.json()
    assert profile["email"] == "owner@acme.com"
    assert profile["role"] == "owner"

    # Try getting profile with invalid token (should fail)
    bad_headers = {"Authorization": "Bearer invalid_token"}
    response_fail = await client.get("/api/v1/users/me", headers=bad_headers)
    assert response_fail.status_code == 401

    # 4. Refresh token rotation (/auth/refresh)
    refresh_req = {"refresh_token": refresh_token}
    response = await client.post("/api/v1/auth/refresh", json=refresh_req)
    assert response.status_code == 200
    new_tokens = response.json()
    assert "access_token" in new_tokens
    assert "refresh_token" in new_tokens
    
    new_access_token = new_tokens["access_token"]
    new_refresh_token = new_tokens["refresh_token"]

    # Old refresh token should now be invalid/revoked due to rotation (should fail)
    response_fail = await client.post("/api/v1/auth/refresh", json=refresh_req)
    assert response_fail.status_code == 401

    # 5. Admin role actions: create a user
    new_user_data = {
        "email": "operator@acme.com",
        "password": "operatorpassword",
        "first_name": "Bob",
        "last_name": "Builder",
        "role": "operator",
    }
    admin_headers = {"Authorization": f"Bearer {new_access_token}"}
    response = await client.post("/api/v1/users/", json=new_user_data, headers=admin_headers)
    assert response.status_code == 201
    operator_user = response.json()
    assert operator_user["email"] == "operator@acme.com"
    assert operator_user["role"] == "operator"

    # List all users under tenant
    response = await client.get("/api/v1/users/", headers=admin_headers)
    assert response.status_code == 200
    user_list = response.json()
    assert len(user_list) == 2  # Owner + Operator

    # 6. Login as operator and verify RBAC protection
    operator_login = {"email": "operator@acme.com", "password": "operatorpassword"}
    response = await client.post("/api/v1/auth/login", json=operator_login)
    op_tokens = response.json()
    op_access_token = op_tokens["access_token"]
    op_refresh_token = op_tokens["refresh_token"]
    
    op_headers = {"Authorization": f"Bearer {op_access_token}"}
    
    # Operator tries to list users (should fail since RBAC allows only owner/admin)
    response_fail = await client.get("/api/v1/users/", headers=op_headers)
    assert response_fail.status_code == 403
    assert response_fail.json()["detail"] == "You do not have permission to perform this action"

    # 7. Logout
    logout_req = {"refresh_token": op_refresh_token}
    response = await client.post("/api/v1/auth/logout", json=logout_req, headers=op_headers)
    assert response.status_code == 200
    assert response.json()["message"] == "Logged out successfully"


async def test_google_auth_flow(client: AsyncClient):
    # 1. Login with a brand new Gmail (should auto-register and return tokens)
    google_data = {
        "credential": "newuser@gmail.com",
        "first_name": "Google",
        "last_name": "User",
    }
    response = await client.post("/api/v1/auth/google", json=google_data)
    assert response.status_code == 200
    tokens = response.json()
    assert "access_token" in tokens
    assert "refresh_token" in tokens

    # Verify that the profile was created with Owner role
    access_token = tokens["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}
    response = await client.get("/api/v1/users/me", headers=headers)
    assert response.status_code == 200
    profile = response.json()
    assert profile["email"] == "newuser@gmail.com"
    assert profile["role"] == "owner"

    # 2. Login with the same Gmail again (should return tokens without error)
    response = await client.post("/api/v1/auth/google", json=google_data)
    assert response.status_code == 200
    new_tokens = response.json()
    assert "access_token" in new_tokens

    # 3. Try logging in with invalid email credential format (should fail)
    bad_data = {
        "credential": "not_an_email",
    }
    response = await client.post("/api/v1/auth/google", json=bad_data)
    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid Google credentials format"

