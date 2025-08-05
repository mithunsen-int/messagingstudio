import React from "react";
import { useRouteError, isRouteErrorResponse } from "react-router-dom";
import { FaSadTear, FaHome } from "react-icons/fa";

const ErrorPage: React.FC = () => {
    const error = useRouteError();
    console.error("🚨 Error caught by router:", error);

    let status = "Oops!";
    let message = "An unexpected error occurred.";

    if (isRouteErrorResponse(error)) {
        status = `${error.status} ${error.statusText}`;
        message = error.data?.message || "This page doesn’t exist or something went wrong.";
    } else if (error instanceof Error) {
        message = error.message;
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-800 via-gray-100 to-white text-center px-6 py-10">
            <div className="max-w-md bg-white bg-opacity-90 shadow-2xl rounded-3xl p-10 border border-gray-300 backdrop-blur-sm">
                <div className="text-6xl mb-4 text-gray-500">
                    <FaSadTear />
                </div>
                <h1 className="text-4xl font-bold text-gray-800 mb-2">{status}</h1>
                <p className="text-gray-600 mb-6">{message}</p>

                <a
                    href="/"
                    className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-gray-500 text-white font-medium shadow hover:bg-rose-600 transition"
                >
                    <FaHome />
                    Take me home
                </a>
            </div>

            <p className="mt-10 text-gray-500 text-sm italic">
                “Even the best pages take a wrong turn sometimes.”
            </p>
        </div>
    );
};

export default ErrorPage;
