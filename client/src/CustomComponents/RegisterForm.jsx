import React, { useActionState, useEffect } from "react";
import { Form, Button, Container } from "react-bootstrap";
import { useNavigate } from "react-router";
import { Link } from "react-router";
import 'bootstrap/dist/css/bootstrap.min.css';
import './Css/LoginForm.css';
import { Register } from "./API/API";
export default function RegisterForm(props) {

    const [state, formAction] = useActionState(submitCredentials, { Username: '', Password: '' });
    const Navidex = useNavigate();
    async function submitCredentials(prevData, formData) {
        const credentials = {
            username: formData.get('Username'),
            password: formData.get('Password')
        }
        try {
            const response = await Register(credentials.username, credentials.password);
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText);
            }
            Navidex('/login');
            return { success: true }
        } catch (error) {
            alert(error);
            return { error: error.message };
        }
    }
    return (
        <div className="login-page-wrapper">
            <div className="login-form-container">
                <h2 className="login-form-title">Register</h2>

                <Form action={formAction} className="login-form">
                    <Form.Group controlId="Username" className="mb-3">
                        <Form.Label className="login-form-label">Username</Form.Label>
                        <Form.Control
                            type="text"
                            name="Username"
                            placeholder="Enter your username"
                            className="login-form-input"
                            required
                        />
                    </Form.Group>

                    <Form.Group controlId="Password" className="mb-3">
                        <Form.Label className="login-form-label">Password</Form.Label>
                        <Form.Control
                            type="password"
                            name="Password"
                            placeholder="Enter your password"
                            className="login-form-input"
                            required
                        />
                    </Form.Group>
                    <Button
                        type="submit"
                        className="login-form-button"
                        disabled={state.loading}
                    >Register
                    </Button>
                </Form>
            </div>
        </div>
    );
}