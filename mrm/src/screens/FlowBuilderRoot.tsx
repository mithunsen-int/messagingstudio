import NavigationBar from "@/components/NavigationBar";
import { useAuth } from "@/contexts/authContext";
import React from "react";
import { Outlet } from "react-router-dom";

export async function loader() {
    return [];
}

export default function FlowBuilderRoot() {
    const { isAuth } = useAuth();

    return (

            <div
                id="main-container-builder"
                className={isAuth ? "auth" : ""}
                style={{ display: "flex" }}
            >
                <Outlet />
            </div>
    );
}
