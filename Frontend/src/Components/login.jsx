import "../Style/Login.css"
import { useState} from "react";
import { Link , useNavigate } from "react-router-dom";
function Login()
{
    const [identifier , setidentifier] = useState("");
    const [password , setPassword] = useState("");
    const [error , setError] = useState("");
    const navigate = useNavigate();

    async function handlelog(e) {
        e.preventDefault();
        setError("");
        if(!identifier || !password) {
            setError("Please Enter email and password");
            return;
        }
        try {
            const res = await fetch("api/auth/login",{
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    identifier,
                    password
                })
            })

            const data = await res.json();
            if(res.ok)
            {
                sessionStorage.setItem("token",data.token);
                navigate("/")
            } else {
                setError(data.message || "Invalid email or password");
            }
        } catch(error)
        {
            setError("server unreachable");
            console.log(error);
        }
    }
    return(
        <>
            <div className="login-container">
                <form onSubmit={handlelog} className="login-box">
                    <h1>Login </h1>
                    <input type="text" placeholder="Enter UserName or Email" value={identifier} onChange={(e) => setidentifier(e.target.value)}/>
                    <br />
                    <input type="password" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)}/>
                    <p><Link to="/forgot-password" className="forgot">forgot password</Link></p>
                    {error && <p style={{ textAlign:"center" , color:"red" , margin:"20px"}} className="error">{error}</p>}
                    <button type="submit">Submit</button>
                    <br />
                    <p style={{ textAlign:"center"}}> Don't have an account? <Link to="/Signup" className="sing-up">Register</Link></p>
                </form>
            </div>
        </>
    )
}

export default Login;