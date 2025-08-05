import React, { useEffect, useState } from "react";
import "./NavigationBar.scss";
import { Label } from "@/components/ui/label"
import {Navbar, Container, Nav, Image, NavItem} from "react-bootstrap";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { useAuth } from "../contexts/authContext";
import {Link, NavLink, useNavigate} from "react-router-dom";
import {ArrowRightStartOnRectangleIcon, UserIcon} from "@heroicons/react/24/outline";
import test from "node:test";
import {LogOutIcon} from "lucide-react";

const NavigationBar = () => {
  const { isAuth, updateAuth } = useAuth();
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [feedback, setFeedback] = useState("");
  const handleSubmitFeedback = () => {
    setShowFeedbackModal(false);
    setShowSuccessToast(true);
    setFeedback("");
    setTimeout(() => {
      setShowSuccessToast(false);
    }, 2000);
  };
  const handleCloseFeedbackModal = () => {
    setShowFeedbackModal(false);
  };
  const handleShowFeedbackModal = () => setShowFeedbackModal(true);
  const toggleShowSuccessToast = () => setShowSuccessToast(!showSuccessToast);
  const navigate = useNavigate();
  function handleClick(link: string){
    return navigate(link);
  }

  useEffect(() => {
    updateAuth();
  }, [updateAuth]);

  const tabs = [
    {
      route: "/logout",
      icon:   <AlertDialog>
        <AlertDialogTrigger>
          <ArrowRightStartOnRectangleIcon className="text-black w-6 m-auto block "></ArrowRightStartOnRectangleIcon></AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure you want to logout?</AlertDialogTitle>
            <AlertDialogDescription>
              Make sure your login details are saved so you don’t lose access to your account – see you soon!
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={()=>handleClick('/logout')}>
              <Button className="w-full p-3 mt-2 mb-2" variant={"default"}>
                <LogOutIcon />
                Logout
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
      label: "New Design",
    },
    {
      route: "/profile",
      icon:  <Link to="/profile"><UserIcon className="text-black w-6 m-auto block "></UserIcon></Link>,
      label: "Profile",
    },
  ];

  return (
      <div className="navbar-container">
        <Navbar expand="lg" className="" id="topnavbar">
          <Container className="align-items-end">
            <Navbar.Brand  href="/">
              <div className="z-10">
                <Image src="/Bubbles-Logo.svg"/>
              </div>
              <div className="flex absolute z-0 -mt-6 ml-8 inter ">
                <Label className="text-black text-lg font-semibold inline-flex">MRM
                  <span className="text-black text-lg font-normal">STUDIO</span></Label>
              </div>
            </Navbar.Brand>
            {/*<Navbar.Toggle aria-controls="navbar-nav" className="navbar-toggle-custom"/>*/}
            {/*<Navbar.Collapse id="navbar-nav">*/}
              <Nav className="ms-auto">
                {/* <Nav.Link href="https://www.usetailor.com/about" className="nav-link-custom">About</Nav.Link> */}
                {isAuth && (
                    <>
                      {tabs.map((tab, index) => (
                          <NavItem key={`tab-${index}`}>
                            {tab.icon}
                          </NavItem>
                      ))}
                    </>
                )}
                {isAuth == false && (
                    <>
                      <NavItem>
                        <NavLink to="/logout">
                          <LogOutIcon />
                        </NavLink>
                      </NavItem>
                      <NavItem>
                        <NavLink to="/signup">
                          <Image src="/user.svg"/>
                        </NavLink>
                      </NavItem>
                    </>
                )}
              </Nav>
            {/*</Navbar.Collapse>*/}
          </Container>
        </Navbar>
      </div>
  );
};
export default NavigationBar;
