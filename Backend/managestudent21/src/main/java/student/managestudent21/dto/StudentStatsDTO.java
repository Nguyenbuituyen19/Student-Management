package student.managestudent21.dto;

import java.math.BigDecimal;
import java.util.Map;

public class StudentStatsDTO {
    private long totalStudents;
    private BigDecimal averageGpa;
    private Map<String, Long> rankCounts;

    public long getTotalStudents() {
        return totalStudents;
    }

    public void setTotalStudents(long totalStudents) {
        this.totalStudents = totalStudents;
    }

    public BigDecimal getAverageGpa() {
        return averageGpa;
    }

    public void setAverageGpa(BigDecimal averageGpa) {
        this.averageGpa = averageGpa;
    }

    public Map<String, Long> getRankCounts() {
        return rankCounts;
    }

    public void setRankCounts(Map<String, Long> rankCounts) {
        this.rankCounts = rankCounts;
    }
}
