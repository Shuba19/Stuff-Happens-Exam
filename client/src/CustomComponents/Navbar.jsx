import React, { useState } from "react";
import { Navbar, Nav, Container } from "react-bootstrap";
import 'bootstrap/dist/css/bootstrap.min.css';
import "./Css/CustomNavbar.css";

export default function MyNavbar(props) {
  const [visible, setVisible] = useState(true);

  return (
    <>
      <div
        className="navbar-hotspot"
        onMouseEnter={() => setVisible(true)}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "10px",
          zIndex: 1060,
          cursor: "pointer"
        }}
      />
      <div
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        style={{
          transition: "top 0.3s",
          position: "fixed",
          width: "100%",
          top: visible ? 0 : -70,
          zIndex: 1050
        }}
      >
        <Navbar bg="dark" variant="dark" expand="lg" className="custom_navbar">
          <Container>
            <Navbar.Brand>Stuff Happens</Navbar.Brand>
            {props.isLogged ? (
              <Navbar.Text className="ms-auto">
                Welcome, {props.username}!
              </Navbar.Text>
            ) : null}
            <Navbar.Toggle aria-controls="basic-navbar-nav" />
            <Navbar.Collapse id="basic-navbar-nav">
              <Nav className="me-auto">
                <Nav.Link href="/">Home</Nav.Link>
                <Nav.Link href="/SingleRound">One Round</Nav.Link>
                {props.isLogged ? (
                  <>
                    <Nav.Link href="/newGame">New Game</Nav.Link>
                    <Nav.Link href="/History">History</Nav.Link>
                    <Nav.Link href="/" onClick={props.handleLogOut}>Logout</Nav.Link>
                    {
                      props.Role === "admin"? (
                        <Nav.Link href="/admin">Admin</Nav.Link>
                      ):null}
                  </>
                ) : (
                  <>
                    <Nav.Link href="/login">Login</Nav.Link>
                    <Nav.Link href="/register">Register</Nav.Link>
                  </>
                )}
              </Nav>
            </Navbar.Collapse>
          </Container>
        </Navbar>
      </div>
    </>
  );
}