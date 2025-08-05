import NavigationBar from "@/components/NavigationBar";
import { useAuth } from "@/contexts/authContext";
import React from "react";
import { Outlet } from "react-router-dom";
import Footer from "@/components/Footer.tsx";
import Header from "@/components/Header.tsx";
// import { getNotes } from "../notes";
import { Toaster } from "@/components/ui/toaster"

export async function loader() {
  return [];
}

export default function Root() {
  const { isAuth } = useAuth();
  const appStyle = {
    minHeight: "75vh",
  };
  return (
    <div className="m-auto block max-w-[760px]">
      <div className="container">
        <div className="flex flex-col min-h-[100vh] justify-between">
          <Header />
          <div
            id="main-container"
            className={`${isAuth ? "auth" : null} flex-1 flex flex-col`}
            style={isAuth ? appStyle : {}}
          >
            <Outlet />
          </div>
          <Footer />
        </div>
      </div>
      <Toaster />
    </div>
  );
}
