import React, { useEffect, useState } from 'react';
import { MrsApi } from '@/utils/MrsApi';
import { useLoaderData, redirect } from 'react-router-dom';
import { useAuth } from '@/contexts/authContext';
import { log } from 'console';

export default function Logout() {
  const justloggedout = useLoaderData()
  const {isAuth, updateAuth } = useAuth();

useEffect(() => {
    logout()
  }, [])

  const logout = async () => {
    try {
      MrsApi.logout();
      updateAuth();
      console.log('isAuth',isAuth);
      redirect("/login");
      window.location.reload();
    } catch (err) {
      console.error(err)
      console.log('err',err)
      console.log('isAuth',isAuth);
      // redirect("/");
    }
  };

  return (
    <div>
      <h2>Logging you out..</h2>
    </div>
  );
};

export async function loader({ params }: { params: any}) {
  try {
    //check if the user is already logged in
    const loggedIn = MrsApi.isAuth();
    if (!loggedIn) {
      console.log("User is already logged out");
      return redirect("/");
    } else {
      return true
    }
  } catch (e) {
    return redirect("/");
  }
}
