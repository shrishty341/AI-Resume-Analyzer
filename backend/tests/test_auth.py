def test_signup_and_login(client):
    signup_response = client.post(
        "/api/auth/signup",
        json={"email": "user@example.com", "full_name": "Test User", "password": "Password@123"},
    )
    assert signup_response.status_code == 201

    login_response = client.post(
        "/api/auth/login",
        json={"email": "user@example.com", "password": "Password@123"},
    )
    assert login_response.status_code == 200
    payload = login_response.json()
    assert payload["access_token"]
    assert payload["user"]["role"] == "user"

