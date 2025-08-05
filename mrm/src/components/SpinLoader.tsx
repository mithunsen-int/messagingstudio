import ClipLoader from "react-spinners/ClipLoader";
import {CSSProperties} from "react";

const SpinLoader = ({isLoading}) =>{
    const override: CSSProperties = {
        display: "block",
        margin: "auto",
        borderColor: "#878888",
        backgroundColor: "#fcfdfc",
    };
    return (
        <div className="fixed top-2/4 left-2/4 -translate-x-2/4 -translate-y-2/4 ">
            <ClipLoader
                color="#000"
                loading={isLoading}
                cssOverride={override}
                size={75}
                aria-label="Loading Spinner"
                data-testid="loader"
            />
        </div>
    )
}

export default SpinLoader;