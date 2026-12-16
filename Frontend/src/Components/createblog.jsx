import Nav from "./nav";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Style/create.css"
function CreateBlog()
{
    
    const [title , settitle] = useState("");
    const [description , setdescription] = useState("");
    const [preview , setpreview] = useState("");
    const [image , setimage] = useState(null);
    const [content , setcontent] = useState("");
    const [tags , settags] = useState("");
    const [error,seterror] = useState("");
    const [success,setsuccess] = useState(false);
    const navigate = useNavigate();
    function handleimage(e)
    {
        const file = e.target.files[0];
        if(file)
        {
            setimage(file);
            setpreview(URL.createObjectURL(file));
        }
    }

    async function handleblog(e) {
        e.preventDefault();
        const formdata = new FormData();
        formdata.append("title",title);
        formdata.append("description",description);
        formdata.append("image",image);
        formdata.append("content",content);
        formdata.append("tags",tags);
        const token = sessionStorage.getItem("token");
        try {
            const res = await fetch("/api/auth/blog",{
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    token,
                    formdata
                })
            })

            const data = res.json();
            if(res.ok)
            {
                setsuccess(true);
            }
            else
            {
                seterror(data.message);
            }
        } catch(error) {
            seterror(error);
        }
    } 
    return(
        <>
            <Nav/>
            <div className="create-container">
                <form className="blog-box" onSubmit={handleblog}>
                    {success ? (<>
                        <h1>Blog was Successfully Created</h1>
                        <button onClick={navigate("/")}>Ok</button>
                    </>):(<>
                        <h1>Create a Blog</h1>

                        <p>Blog title</p>
                        <input type="text" placeholder="Title" value={title} onChange={(e)=>settitle(e.target.value)} required/>

                        <p>Short Description</p>
                        <input type="text" placeholder="Description" value={description} onChange={(e)=>setdescription(e.target.value)} required/>

                        <p>Cover image</p>
                        <input type="file" onChange={handleimage} accept="image/*" required/>
                        {preview && (<img src={preview} alt="preview" width="200"></img>)}

                        <p>Blog content</p>
                        <textarea placeholder="write blog content" value={content} onChange={(e)=>setcontent(e.target.value)} required></textarea>

                        <p>Tags</p>
                        <input type="text" placeholder="Enter tags separated by ," value={tags} onChange={(e)=>settags(e.target.value)} required/>
                        <br />
                        {error && <p style={{ textAlign:"center" , color:"red" , margin:"20px"}} className="error">{error}</p>}
                        <br />
                        <button type="submit">Publish Blog</button>
                    </>)}
                </form>
            </div>
        </>
    )
}
export default CreateBlog;