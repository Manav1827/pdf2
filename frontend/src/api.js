// import axios from "axios";

// const API = axios.create({
//   baseURL: "http://127.0.0.1:8000",
// });

// export const uploadPDF = async (file) => {
//   const formData = new FormData();
//   formData.append("file", file);
//   const res = await API.post("/extract", formData, {
//     headers: { "Content-Type": "multipart/form-data" },
//   });
//   return res.data;
// };



//page by page output
import axios from "axios";

export const uploadPDF = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const res = await axios.post("http://127.0.0.1:8000/extract", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return res.data;
};
