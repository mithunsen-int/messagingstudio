import NavigationBar from "@/components/NavigationBar";
import { useAuth } from "@/contexts/authContext";
import React from "react";
import { Outlet } from "react-router-dom";
import {StudioPanel} from "@/components/StudioPanel";
// import { getNotes } from "../notes";

export async function loader() {
  return [];
}

export default function StudioRoot() {
  const { isAuth } = useAuth();

    const setKeyDown = (e : any) => {
        if (e.keyCode === 46) {
            const element = Array.from(document.getElementsByClassName("selected"));
            if(element.length>0 ) {
                if( document.activeElement === element[0])
                   document.getElementById('del')!.click();
               // alert(e.keyCode);
            }
        }
    };


  return (
    <>
      <div
        id="main-container-studio"
        className={isAuth ? "auth" : ""}
        style={{ display: "flex" }}
        onKeyDown={(e: React.KeyboardEvent) => setKeyDown(e)}
      >
        <Outlet />
      </div>
      </>
  );
}
