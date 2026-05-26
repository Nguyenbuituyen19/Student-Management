package student.managestudent21.utils;

import java.math.BigDecimal;

public final class AcademicRankUtil {
    public static final String RANK_GIOI = "Gi\u1ecfi";
    public static final String RANK_KHA = "Kh\u00e1";
    public static final String RANK_TRUNG_BINH = "Trung b\u00ecnh";
    public static final String RANK_YEU = "Y\u1ebfu";

    private AcademicRankUtil() {
    }

    public static String calculate(BigDecimal gpa) {
        if (gpa == null) {
            return RANK_YEU;
        }
        if (gpa.compareTo(new BigDecimal("8.0")) >= 0) {
            return RANK_GIOI;
        }
        if (gpa.compareTo(new BigDecimal("6.5")) >= 0) {
            return RANK_KHA;
        }
        if (gpa.compareTo(new BigDecimal("5.0")) >= 0) {
            return RANK_TRUNG_BINH;
        }
        return RANK_YEU;
    }
}
