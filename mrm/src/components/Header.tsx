import { Image, Navbar } from "react-bootstrap";
import { Label } from "@/components/ui/label.tsx";
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { MrsApi } from "@/utils/MrsApi.ts";
import { useAuth } from "@/contexts/authContext.tsx";
import {
  LogOutIcon,
  MoreHorizontalIcon,
  Trash2Icon,
  UserIcon,
} from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Button } from "@/components/ui/button.tsx";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { MrsApiUser } from "@/utils/types.tsx";
import UpdateProfileDialog from "./UpdateProfileDialog";
import AccountDropdown from "./AccountDropdown";

const Header = () => {
  const { isAuth, updateAuth, user, updateUser } = useAuth(); // User and setUser now from AuthContext

  const navigate = useNavigate();
  function handleRedirect(link: string) {
    return navigate(link);
  }

  // Local user state and useEffect for fetching user are removed as AuthContext handles this

  return (
    <header className="bg-white pb-[61px]">
      <nav
        className="mx-auto flex max-w-7xl items-center justify-between pt-[20px] pb-0"
        aria-label="Global"
      >
        <div className="flex lg:flex-1 justify-between">
          <Link to={"/"} className="h-[44px] cursor-pointer">
            <img className="w-auto" src="/messagingstudiologo.svg" alt="" />
          </Link>

          {MrsApi.isAuth() && user && <AccountDropdown />}
        </div>
      </nav>
    </header>
  );
};

export default Header;
