// //socket.io
// import React, { useState, useEffect } from "react";
// import { uploadPDF } from "./api";
// import { io } from "socket.io-client";

// export default function App() {
//   const [file, setFile] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [data, setData] = useState([]);
//   const [messages, setMessages] = useState([]);

//   useEffect(() => {
//     const socket = io("http://127.0.0.1:8000", {
//       transports: ["websocket"],
//       reconnection: true,
//       reconnectionAttempts: Infinity, // 🔥 Keep trying forever
//       reconnectionDelay: 2000,
//       timeout: 20000, // 🔥 Allow more time to connect
//     });

//     socket.on("connect", () => console.log("✅ Socket.IO connected"));
//     socket.on("disconnect", (reason) => console.log("❌ Disconnected:", reason));
//     socket.on("connect_error", (err) => console.error("⚠️ Connect error:", err));

//     socket.on("server_message", (msg) => console.log("ℹ️ Server:", msg));
//     socket.on("progress", (msg) => {
//       console.log("📡 Progress event:", msg);
//       setMessages((prev) => [...prev, msg?.message || JSON.stringify(msg)]);
//     });
//     socket.on("page_data", (msg) => {
//       console.log("📄 Page data event:", msg);
//       if (msg?.payload) setData((prev) => [...prev, ...msg.payload]);
//     });

//     socket.on("heartbeat", (msg) => {
//       console.log("💓 Heartbeat received for page:", msg.page);
//     });

//     return () => socket.disconnect();
//   }, []);

//   const handleUpload = async () => {
//     if (!file) return alert("Please select a PDF");
//     setLoading(true);
//     setMessages([]);
//     setData([]);
//     try {
//       await uploadPDF(file);
//     } catch (err) {
//       console.error(err);
//       alert("Error extracting PDF");
//     }
//     setLoading(false);
//   };

//   const downloadCSV = () => {
//     if (!data.length) return;
//     const headers = Object.keys(data[0]);
//     const csvRows = [
//       headers.join(","),
//       ...data.map((row) =>
//         headers.map((field) => JSON.stringify(row[field] ?? "")).join(",")
//       ),
//     ];
//     const csv = csvRows.join("\n");

//     const blob = new Blob([csv], { type: "text/csv" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = "extracted_data.csv";
//     a.click();
//     URL.revokeObjectURL(url);
//   };

//   return (
//     <div style={{ padding: "20px" }}>
//       <h1>📄 Gujarati PDF Data Extractor</h1>
//       <input type="file" onChange={(e) => setFile(e.target.files[0])} />
//       <button
//         onClick={handleUpload}
//         disabled={loading}
//         style={{ marginLeft: "10px" }}
//       >
//         {loading ? "Processing..." : "Upload"}
//       </button>

//       {messages.length > 0 && (
//         <div style={{ marginTop: "20px" }}>
//           <h3>📡 Extraction Progress</h3>
//           <ul>
//             {messages.map((msg, i) => (
//               <li key={i}>{msg}</li>
//             ))}
//           </ul>
//         </div>
//       )}

//       {data.length > 0 && (
//         <>
//           <button onClick={downloadCSV} style={{ marginTop: "20px" }}>
//             ⬇️ Download CSV
//           </button>
//           <table border="1" style={{ marginTop: "20px", width: "100%" }}>
//             <thead>
//               <tr>
//                 {Object.keys(data[0]).map((key) => (
//                   <th key={key}>{key}</th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody>
//               {data.map((row, idx) => (
//                 <tr key={idx}>
//                   {Object.values(row).map((val, i) => (
//                     <td key={i}>{val}</td>
//                   ))}
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </>
//       )}
//     </div>
//   );
// }




//good ui

//socket.io
import React, { useState, useEffect } from "react";
import { uploadPDF } from "./api";
import { io } from "socket.io-client";
import "./App.css";

export default function App() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const socket = io("http://127.0.0.1:8000", {
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 2000,
      timeout: 20000,
    });

    socket.on("connect", () => console.log("✅ Socket.IO connected"));
    socket.on("disconnect", (reason) => console.log("❌ Disconnected:", reason));
    socket.on("connect_error", (err) => console.error("⚠️ Connect error:", err));

    socket.on("server_message", (msg) => console.log("ℹ️ Server:", msg));
    socket.on("progress", (msg) => {
      console.log("📡 Progress:", msg);
      setMessages((prev) => [...prev, msg?.message || JSON.stringify(msg)]);
    });
    socket.on("page_data", (msg) => {
      console.log("📄 Page data:", msg);
      if (msg?.payload) setData((prev) => [...prev, ...msg.payload]);
    });
    socket.on("heartbeat", (msg) => console.log("💓 Heartbeat:", msg.page));

    return () => socket.disconnect();
  }, []);

  const handleUpload = async () => {
    if (!file) return alert("Please select a PDF");
    setLoading(true);
    setMessages([]);
    setData([]);
    try {
      await uploadPDF(file);
    } catch (err) {
      console.error(err);
      alert("Error extracting PDF");
    }
    setLoading(false);
  };

  const downloadCSV = () => {
    if (!data.length) return;
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(","),
      ...data.map((row) =>
        headers.map((field) => JSON.stringify(row[field] ?? "")).join(",")
      ),
    ];
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "extracted_data.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearAll = () => {
    setFile(null);
    setMessages([]);
    setData([]);
    setSearch("");
  };

  const filteredData = data.filter((row) =>
    Object.values(row).some((val) =>
      val?.toString().toLowerCase().includes(search.toLowerCase())
    )
  );

  return (
    <div className="container">
      <div className="header fade-in">
        <h1>
          <div className="header-icon">📄</div>
          Gujarati PDF Extractor
        </h1>
        <p>Upload your PDF, see real-time extraction, and download CSV data.</p>
        <div className={`status ${messages.length ? "connected" : ""}`}>
          <span>{messages.length ? "🟢" : "⚡"}</span>
          {messages.length ? "Connected" : "Disconnected"}
        </div>
      </div>

      <div className="main-content fade-in">
        <div className="card">
          <div className="card-header">
            <div className="card-icon">📁</div>
            <h2>Upload PDF</h2>
          </div>
          <p>Select or drag & drop your PDF</p>

          <div
            className={`upload-area`}
            onClick={() => document.getElementById("fileInput").click()}
          >
            {file ? (
              <>
                <div className="upload-icon">✅</div>
                <div className="upload-text">{file.name}</div>
              </>
            ) : (
              <>
                <div className="upload-icon">📤</div>
                <div className="upload-text">Drag & Drop your PDF here</div>
                <div className="upload-subtext">or click to browse</div>
              </>
            )}
          </div>

          <input
            id="fileInput"
            type="file"
            accept=".pdf"
            onChange={(e) => setFile(e.target.files[0])}
          />

          <div className="buttons">
            <button
              className="btn btn-primary"
              onClick={handleUpload}
              disabled={!file || loading}
            >
              {loading ? "Processing..." : "🔄 Extract Data"}
            </button>
            <button className="btn btn-secondary" onClick={clearAll}>
              Clear All
            </button>
            <button
              className="btn btn-export"
              onClick={downloadCSV}
              disabled={!data.length}
            >
              💾 Export CSV
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-icon">⚡</div>
            <h2>Live Progress</h2>
          </div>
          <p>Real-time extraction updates</p>
          <div>
            {messages.length ? (
              messages.map((msg, idx) => (
                <div key={idx} className="error-item" style={{ color: "#0891b2" }}>
                  {msg}
                </div>
              ))
            ) : (
              <div className="error-item">⚠️ No updates yet</div>
            )}
          </div>
        </div>
      </div>

      {data.length > 0 && (
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by name, ID, etc..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      <div className="data-section fade-in">
        <div className="data-header">
          <div className="data-icon">📊</div>
          <h2>Extracted Data</h2>
        </div>
        {filteredData.length ? (
          <div className="table-container">
            <table className="styled-table">
              <thead>
                <tr>
                  {Object.keys(filteredData[0]).map((key) => (
                    <th key={key}>{key}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredData.map((row, idx) => (
                  <tr key={idx}>
                    {Object.values(row).map((val, i) => (
                      <td key={i}>{val || "—"}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">📊</div>
            <h3>No Data Found</h3>
            <p>Try uploading a PDF or searching for a voter.</p>
          </div>
        )}
      </div>
    </div>
  );
}
