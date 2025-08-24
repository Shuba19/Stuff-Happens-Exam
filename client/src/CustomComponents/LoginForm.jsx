import React, {useActionState, useEffect} from "react";
import { useNavigate } from "react-router";
import {Form, Button, Container} from "react-bootstrap";
import {Link} from "react-router";
import 'bootstrap/dist/css/bootstrap.min.css';
import './Css/LoginForm.css';

export default function LoginForm(props) {
    const [state, formAction] = useActionState(submitCredentials, {Username: '', Password: ''});
    const Navidex = useNavigate();
    useEffect(() => {
        if(props.isLogged) {
            Navidex('/');
        }   
    }, [state, props, Navidex]);
    async function submitCredentials(prevData, formData) {
        const credentials = {
            username: formData.get('Username'),
            password: formData.get('Password')
        }
        try {
            const response = await props.handleLogin(credentials);
            if(response === undefined) {
                throw new Error("Login failed. Please try again.");
            }else if (response.ok) {
                return {success: true};
            } 
        } catch (error) {
            console.error("Login error:", error); 
            alert(error);
            return {error: error.message};
        }
    }

    return (
        <div className="login-page-wrapper">
            <div className="login-form-container">
                <h2 className="login-form-title">Login</h2>
                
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
                    >
                        {state.loading ? (
                            <>
                                <span className="login-loading-spinner"></span>
                                Logging in...
                            </>
                        ) : (
                            'Login'
                        )}
                    </Button>
                </Form>
            </div>
        </div>
    );
}