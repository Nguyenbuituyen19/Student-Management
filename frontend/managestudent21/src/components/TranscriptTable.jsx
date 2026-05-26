const TranscriptTable = ({ grades = [] }) => {
  const totalCredits = grades.reduce(
    (sum, grade) => sum + Number(grade.credits || 0),
    0
  );
  const weightedTotal = grades.reduce(
    (sum, grade) =>
      sum + Number(grade.score || 0) * Number(grade.credits || 0),
    0
  );
  const average = totalCredits ? weightedTotal / totalCredits : 0;

  return (
    <div className="card border-0 shadow-sm">
      <div className="card-header bg-white d-flex justify-content-between align-items-center">
        <h2 className="h5 mb-0">Bảng điểm môn học</h2>
        <span className="badge bg-primary">
          GPA {grades.length ? average.toFixed(2) : "0.00"}
        </span>
      </div>
      <div className="table-responsive">
        <table className="table table-striped align-middle mb-0">
          <thead>
            <tr>
              <th>Mã môn</th>
              <th>Tên môn</th>
              <th>Tín chỉ</th>
              <th>Điểm</th>
              <th>Học kỳ</th>
              <th>Năm học</th>
              <th>Ghi chú</th>
            </tr>
          </thead>
          <tbody>
            {grades.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center text-muted py-4">
                  Chưa có điểm môn học
                </td>
              </tr>
            ) : (
              grades.map((grade) => (
                <tr key={grade.id}>
                  <td>{grade.subjectCode}</td>
                  <td>{grade.subjectName}</td>
                  <td>{grade.credits}</td>
                  <td>{Number(grade.score).toFixed(2)}</td>
                  <td>{grade.semester}</td>
                  <td>{grade.academicYear}</td>
                  <td>{grade.note || ""}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TranscriptTable;
