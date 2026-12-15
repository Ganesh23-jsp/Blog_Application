import "../Style/Login.css"
import { useState} from "react";
import { Link , useNavigate } from "react-router-dom";

function Signup()
{
    const [user , setUser] = useState("");
    const [email , setEmail] = useState("");
    const [password , setPassword] = useState("");
    const [cpassword , setCPassword] = useState("");
    const [error , setError] = useState("");
    const navigate = useNavigate();
    async function handlesignup(e) {
        e.preventDefault();
        setError("");
        if(!user || !email || !password || !cpassword)
        {
            setError("Fields are missing");
            return;
        }
        if(password !== cpassword)
        {
            setError("Password is not same");
            return;
        }
        try {
            const res = await fetch("http://localhost:5001/api/auth/Register",{
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    user,
                    email,
                    password
                })
            })
            const data = await res.json();
            if(res.ok)
            {
                sessionStorage.setItem("token",data.token);
                navigate("/");
            }
            else
            {
                setError(data.message || "Existing User name or Password");
            }
        } catch (error) {
            setError("Server unreachable");
            console.log(error);
        }
    }
    return(
        
        <>
            <div className="login-container">
                <form onSubmit={handlesignup} className="login-box">
                    <h1>Register</h1>
                    <input type="text" placeholder="Enter User Name" value={user} onChange={(e) => setUser(e.target.value)}/>
                    <br />
                    <input type="email" placeholder="Enter Email" value={email} onChange={(e) => setEmail(e.target.value)}/>
                    <br />
                    <input type="password" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)}/>
                    <br />
                    <input type="password" placeholder="Conform password" value={cpassword} onChange={(e) => setCPassword(e.target.value)}/>
                    <br />
                    {error && <p style={{ textAlign:"center" , color:"red" , margin:"20px"}} className="error">{error}</p>}
                    <button type="submit">Submit</button>
                    <br />
                    <p style={{ textAlign:"center"}}> I have an account? <Link to="/login" className="sing-up">Login</Link></p>
                </form>
            </div>
        </>
    )
}

export default Signup;