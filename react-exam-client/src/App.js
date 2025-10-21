import React, { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 5;

  const fetchUsers = async (p = page, s = search) => {
    try {
      if (s.trim() === "") {
        const res = await fetch(
          `http://localhost:3001/api/users?_page=${p}&_limit=${limit}`
        );
        const data = await res.json();

        if (Array.isArray(data)) {
          setUsers(data);
          setTotalPages(1);
        } else {
          setUsers(data.data || []);
          const totalRows = data.pagination?._totalRows || 0;
          setTotalPages(Math.ceil(totalRows / limit) || 1);
        }
      } else {
        const res = await fetch(
          `http://localhost:3001/api/users/filter?email=${encodeURIComponent(
            s
          )}`
        );
        const data = await res.json();

        const fullList = Array.isArray(data) ? data : data.data || [];
        setFilteredUsers(fullList);

        const start = (p - 1) * limit;
        const end = start + limit;
        setUsers(fullList.slice(start, end));

        setTotalPages(Math.ceil(fullList.length / limit) || 1);
      }
    } catch (err) {
      console.error("Lỗi fetch:", err);
    }
  };

  useEffect(() => {
    fetchUsers(page, search);
  }, [page]);

  const handleSearchKey = (e) => {
    if (e.key === "Enter") {
      setPage(1);
      fetchUsers(1, search);
    }
  };

  const handlePageClick = (p) => setPage(p);

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa user này không?")) return;

    try {
      const res = await fetch(`http://localhost:3001/api/users/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        alert("Đã xóa thành công!");
        fetchUsers(page, search);
      } else {
        alert("Xóa thất bại!");
      }
    } catch (err) {
      console.error("Lỗi khi xóa:", err);
    }
  };

  return (
    <div className="container">
      <div className="search-bar">
        <div className="search-label">Tìm kiếm</div>
        <input
          type="text"
          placeholder="Email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleSearchKey}
          className="search-input"
        />
      </div>

      <table className="user-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Email</th>
            <th>Birthday</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {users.length > 0 ? (
            users.map((u, index) => (
              <tr key={u.id}>
                <td>{(page - 1) * limit + index + 1}</td>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.birthday}</td>
                <td>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(u.id)}
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" className="no-data">
                Không có dữ liệu
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div className="pagination">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => handlePageClick(p)}
              className={`page-btn ${page === p ? "active" : ""}`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
