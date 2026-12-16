import Nav from "./nav"
import { Link } from "react-router-dom";
function Home()
{
    return(
        <>
            <style>
                {`
                    .container
                    {
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                    }

                    .Welcome
                    {
                        font-family: "Poppins", "Segoe UI", system-ui, -apple-system, sans-serif;
                        font-size: 65px;
                        margin-top: 250px;
                    }

                    .container button
                    {
                        font-size: 25px;
                        background-color: azure;
                        padding: 15px;
                        border-radius: 15px;
                        border: none;
                        transition: 0.5s;
                    }

                    .container button:hover
                    {
                        background-color: rgb(60, 5, 189);
                        padding: 18px;
                        border: 1px solid black;
                        color: azure;
                    }
                `}
            </style>
            < Nav/>
            <div className="container">
                <h1 className="Welcome">Welcome to BlogSpace</h1>
                { sessionStorage.getItem("token") &&
                    <><Link to="/createblog"><button type="button">Create Blog</button></Link></>
                }
            </div>
        </>
    )
}

export default Home;