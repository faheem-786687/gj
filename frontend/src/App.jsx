
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Upload, FileText, Eye, RefreshCw, Cloud,
  CheckCircle2, Clock, AlertCircle, Search,
  Database, ArrowRight, ShieldCheck, HardDrive,
  X, CloudUpload, Activity
} from "lucide-react";

import "./App.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const SOURCE_REGION = import.meta.env.VITE_SOURCE_REGION || "Mumbai";
const DESTINATION_REGION =
  import.meta.env.VITE_DESTINATION_REGION || "Destination Region";

function formatSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function App() {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [dragging, setDragging] = useState(false);

  const fileInput = useRef(null);

  const fetchFiles = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/api/files`);

      if (!response.ok) {
        throw new Error("Unable to fetch files from server");
      }

      const data = await response.json();
      setFiles(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleFileSelect = (file) => {
    if (file) {
      setSelectedFile(file);
      setMessage("");
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage("Please select a file first.");
      return;
    }

    try {
      setUploading(true);
      setMessage("");

      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(`${API}/api/files/upload`, {
        method: "POST",
        body: formData
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Upload failed");
      }

      setMessage("File uploaded successfully!");
      setSelectedFile(null);

      if (fileInput.current) {
        fileInput.current.value = "";
      }

      await fetchFiles();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleView = async (key) => {
    try {
      const response = await fetch(
        `${API}/api/files/view?key=${encodeURIComponent(key)}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to open file");
      }

      window.open(result.url, "_blank", "noopener,noreferrer");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const getStatus = (status) => {
    const value = (status || "").toUpperCase();

    if (value === "COMPLETED" || value === "REPLICA") {
      return (
        <span className="status completed">
          <CheckCircle2 size={15} /> Replicated
        </span>
      );
    }

    if (value === "PENDING" || value === "PENDING_REPLICATION") {
      return (
        <span className="status pending">
          <Clock size={15} /> Pending
        </span>
      );
    }

    if (value === "FAILED" || value === "FAILED_REPLICATION") {
      return (
        <span className="status failed">
          <AlertCircle size={15} /> Failed
        </span>
      );
    }

    return (
      <span className="status unknown">
        <Activity size={15} /> Checking
      </span>
    );
  };

  const totalSize = files.reduce(
    (total, file) => total + (Number(file.size) || 0),
    0
  );

  const replicatedCount = files.filter((file) =>
    ["COMPLETED", "REPLICA"].includes(
      (file.replicationStatus || "").toUpperCase()
    )
  ).length;

  const pendingCount = files.filter((file) =>
    ["PENDING", "PENDING_REPLICATION"].includes(
      (file.replicationStatus || "").toUpperCase()
    )
  ).length;

  const filteredFiles = useMemo(() => {
    return files.filter((file) =>
      file.key.toLowerCase().includes(search.toLowerCase())
    );
  }, [files, search]);

  return (
    <div className="app">

      {/* Header */}
      <header className="header">
        <div className="brand">
          <div className="brand-icon">
            <Cloud size={25} />
          </div>

          <div>
            <h2>CloudVault</h2>
            <p>Intelligent Cloud Storage</p>
          </div>
        </div>

        <div className="header-right">
          <span className="live-indicator">
            <span className="live-dot"></span>
            System Active
          </span>

          <div className="header-tag">
            <ShieldCheck size={16} />
            AWS Protected
          </div>
        </div>
      </header>

      <main className="container">

        {/* Welcome */}
        <section className="welcome">
          <div>
            <span className="eyebrow">CLOUD STORAGE DASHBOARD</span>
            <h1>Welcome to CloudVault</h1>
            <p>
              Manage your files and monitor cross-region
              replication from one place.
            </p>
          </div>

          <button
            className="refresh"
            onClick={fetchFiles}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={loading ? "spin" : ""}
            />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </section>

        {/* Region cards */}
        <section className="region-grid">

          <div className="region-card source-card">
            <div className="region-top">
              <div className="region-icon">
                <Database size={22} />
              </div>
              <span className="region-label">SOURCE REGION</span>
            </div>

            <h3>{SOURCE_REGION}</h3>
            <p>Primary storage location</p>

            <div className="bucket-name">
              <span>Bucket</span>
              <strong>fhm12</strong>
            </div>
          </div>

          <div className="connection">
            <div className="connection-line"></div>
            <div className="connection-icon">
              <ArrowRight size={21} />
            </div>
            <span>Cross Region Replication</span>
          </div>

          <div className="region-card destination-card">
            <div className="region-top">
              <div className="region-icon">
                <Cloud size={22} />
              </div>
              <span className="region-label">DESTINATION REGION</span>
            </div>

            <h3>{DESTINATION_REGION}</h3>
            <p>Replica storage location</p>

            <div className="bucket-name">
              <span>Bucket</span>
              <strong>fhm45</strong>
            </div>
          </div>

        </section>

        {/* Statistics */}
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon blue">
              <FileText size={21} />
            </div>
            <p>Total Files</p>
            <h2>{files.length}</h2>
            <span>Stored in source bucket</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">
              <HardDrive size={21} />
            </div>
            <p>Total Storage</p>
            <h2>{formatSize(totalSize)}</h2>
            <span>Combined file size</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle2 size={21} />
            </div>
            <p>Replicated</p>
            <h2>{replicatedCount}</h2>
            <span>Successfully replicated</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Clock size={21} />
            </div>
            <p>Pending</p>
            <h2>{pendingCount}</h2>
            <span>Awaiting replication</span>
          </div>

        </section>

        {/* Upload */}
        <section className="panel upload-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">FILE MANAGEMENT</span>
              <h2>Upload your files</h2>
              <p>Upload files directly to your AWS source bucket.</p>
            </div>

            <div className="upload-heading-icon">
              <CloudUpload size={24} />
            </div>
          </div>

          <div
            className={`upload-zone ${dragging ? "dragging" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFileSelect(e.dataTransfer.files[0]);
            }}
          >
            <div className="upload-icon">
              <Upload size={29} />
            </div>

            <h3>Drag and drop your file here</h3>
            <p>or browse files from your computer</p>

            <input
              ref={fileInput}
              id="fileInput"
              type="file"
              onChange={(e) =>
                handleFileSelect(e.target.files[0] || null)
              }
            />

            <button
              className="browse-button"
              type="button"
              onClick={() => fileInput.current?.click()}
            >
              Browse Files
            </button>

            {selectedFile && (
              <div className="selected-file">
                <FileText size={19} />
                <div>
                  <strong>{selectedFile.name}</strong>
                  <span>{formatSize(selectedFile.size)}</span>
                </div>
                <button
                  className="remove-file"
                  onClick={() => {
                    setSelectedFile(null);
                    if (fileInput.current) fileInput.current.value = "";
                  }}
                  aria-label="Remove selected file"
                >
                  <X size={17} />
                </button>
              </div>
            )}
          </div>

          <div className="upload-footer">
            <div className="secure-note">
              <ShieldCheck size={17} />
              Secure upload to Amazon S3
            </div>

            <button
              className="upload-button"
              onClick={handleUpload}
              disabled={uploading || !selectedFile}
            >
              <Upload size={18} />
              {uploading ? "Uploading..." : "Upload File"}
            </button>
          </div>
        </section>

        {/* Notification */}
        {message && (
          <div
            className={`message ${
              message.toLowerCase().includes("success")
                ? "success-message"
                : "error-message"
            }`}
          >
            {message.toLowerCase().includes("success") ? (
              <CheckCircle2 size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
            {message}

            <button onClick={() => setMessage("")}>
              <X size={17} />
            </button>
          </div>
        )}

        {/* Files table */}
        <section className="panel files-panel">

          <div className="files-heading">
            <div>
              <span className="eyebrow">STORAGE OVERVIEW</span>
              <h2>Stored Files</h2>
              <p>Monitor your uploaded files and replication status.</p>
            </div>

            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search files..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="empty">
              <RefreshCw className="spin" size={27} />
              <p>Loading your files...</p>
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="empty">
              <FileText size={40} />
              <h3>No files found</h3>
              <p>
                {search
                  ? "Try a different search term."
                  : "Upload your first file to get started."}
              </p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>FILE NAME</th>
                    <th>FILE SIZE</th>
                    <th>REPLICATION STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredFiles.map((file) => (
                    <tr key={file.key}>
                      <td>
                        <div className="file-name">
                          <div className="file-icon">
                            <FileText size={19} />
                          </div>
                          <span>{file.key}</span>
                        </div>
                      </td>

                      <td>{formatSize(Number(file.size) || 0)}</td>

                      <td>{getStatus(file.replicationStatus)}</td>

                      <td>
                        <button
                          className="view-button"
                          onClick={() => handleView(file.key)}
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="table-footer">
            <span>
              Showing {filteredFiles.length} of {files.length} files
            </span>
            <span>
              Source: <strong>fhm12</strong>
            </span>
          </div>

        </section>

        <footer className="footer">
          <div className="footer-brand">
            <Cloud size={19} />
            <strong>CloudVault</strong>
          </div>
          <p>Powered by Amazon S3 Cross-Region Replication</p>
          <span>Secure. Reliable. Scalable.</span>
        </footer>

      </main>
    </div>
  );
}

export default App;
