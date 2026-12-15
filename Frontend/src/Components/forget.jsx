import "../Style/Login.css"
import { useState} from "react";
import { useNavigate } from "react-router-dom";
function Forget()
{
    const [email , setEmail] = useState("");
    const [opt , setOpt] = useState();
    const [isopt , setIsopt] = useState(true);
    const [error , seterror] = useState("");
    const [newpassword , setnewpassword] = useState(true);
    const [password , setPassword] = useState("");
    const [cpassword, setCpassword] = useState("");
    const navigate = useNavigate();

    async function GetOtp(e) {
        e.preventDefault();
        seterror("");
        if(!email)
        {
            seterror("Please Enter email");
            return;
        }
        try {
            const res = await fetch("/api/auth/otp",{
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email
                })
            })
            const data = await res.json();
            if(res.ok)
            {
                setIsopt(false);
            }
            else{
                seterror(data.message || "Email is not Exist");
            }
        } catch(error)
        {
            seterror("server unreachable");
            console.log(error);
        }
    }

    async function SubmitOtp(e) {
        e.preventDefault();
        seterror("");
        if(!opt)
        {
            seterror("Please Enter OTP");
            return;
        }
        try {
            const res = await fetch("/api/auth/submitotp",{
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    opt
                })
            })
            const data = await res.json();
            if(res.ok)
            {
                setnewpassword(false);
            }
            else{
                seterror(data.message || "Email is not Exist");
            }
        } catch(error)
        {
            seterror("server unreachable");
            console.log(error);
        }
    }

    async function SetPassword(e) {
        e.preventDefault();
        seterror("");
        if(!password || !cpassword)
        {
            seterror("Please Enter Password");
            return;
        }
        if(password !== cpassword)
        {
            seterror("Please Enter same Password");
            return;
        }
        try {
            const res = await fetch("/api/auth/setpassword",{
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    password
                })
            })
            const data = await res.json();
            if(res.ok)
            {
                navigate("/login");
            }
            else{
                seterror(data.message || "Email is not Exist");
            }
        } catch(error)
        {
            seterror("server unreachable");
            console.log(error);
        }
    }

    return(
        <>
            <div className="login-container">
                {newpassword ? (
                    <form action="" className="login-box">
                        <h1>Forget Password</h1>
                        {isopt ? ( <>
                            <input type="email" placeholder="Enter Email" value={email} onChange={(e)=>setEmail(e.target.value)}/>
                            <br /> </>) : ( <>
                            <input type="number" placeholder="Enter OTP" value={opt} onChange={(e)=>setOpt(e.target.value)}/>
                            <br /> </>)
                        }
                        {error && <p style={{ textAlign:"center" , color:"red" , margin:"20px"}} className="error">{error}</p>}
                        {isopt ? (<button onClick={GetOtp}>Send opt</button>) : (<button onClick={SubmitOtp}>Submit</button>)}
                    </form> ) : (<form onSubmit={SetPassword} className="login-box">
                        <h1>New Password</h1>
                        <input type="password" placeholder="new Password" value={password} onChange={(e)=>setPassword(e.target.value)}/>
                        <br />
                        <input type="passwrod" placeholder="Conform Password" value={cpassword} onChange={(e)=>setCpassword(e.target.value)}/>
                        <br />
                        {error && <p style={{ textAlign:"center" , color:"red" , margin:"20px"}} className="error">{error}</p>}
                        <button type="submit">Submit</button>
                    </form>)
                }
            </div>
        </>
    )
}
export default Forget;