#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <iomanip>

using namespace std;

class Student {
private:
    string rollNo;
    string name;
    int internalMarks[5]; // Out of 30 (CA1-CA4 / PCA)
    int endSemMarks[5];   // Out of 70 (University Exam)
    int totalSubMarks[5]; // Internal + EndSem (Out of 100)
    double credits[5];    // Subject Credits
    string subGrades[5];
    int gradePoints[5];
    double creditPoints[5];

    int grandTotal;
    double percentage;
    double totalCredits;
    double totalCreditPoints;
    double sgpa;
    string overallGrade;
    string status;

    void getGradeAndPoint(int marks, string& g, int& gp) {
        if (marks >= 90) { g = "O"; gp = 10; }
        else if (marks >= 80) { g = "E"; gp = 9; }
        else if (marks >= 70) { g = "A"; gp = 8; }
        else if (marks >= 60) { g = "B"; gp = 7; }
        else if (marks >= 50) { g = "C"; gp = 6; }
        else if (marks >= 40) { g = "D"; gp = 5; }
        else { g = "F"; gp = 2; }
    }

    void calculateCollegeResult() {
        grandTotal = 0;
        totalCredits = 0.0;
        totalCreditPoints = 0.0;
        bool hasBacklog = false;

        for (int i = 0; i < 5; i++) {
            totalSubMarks[i] = internalMarks[i] + endSemMarks[i];
            grandTotal += totalSubMarks[i];

            getGradeAndPoint(totalSubMarks[i], subGrades[i], gradePoints[i]);
            if (totalSubMarks[i] < 40) {
                hasBacklog = true;
            }

            creditPoints[i] = credits[i] * gradePoints[i];
            totalCredits += credits[i];
            totalCreditPoints += creditPoints[i];
        }

        percentage = (grandTotal / 500.0) * 100.0;
        sgpa = (totalCredits > 0) ? (totalCreditPoints / totalCredits) : 0.0;

        if (hasBacklog) {
            status = "XP (BACKLOG)";
            overallGrade = "F";
        } else {
            status = "PASS (P)";
            if (sgpa >= 9.0) overallGrade = "O";
            else if (sgpa >= 8.0) overallGrade = "E";
            else if (sgpa >= 7.0) overallGrade = "A";
            else if (sgpa >= 6.0) overallGrade = "B";
            else if (sgpa >= 5.0) overallGrade = "C";
            else overallGrade = "D";
        }
    }

public:
    Student(string r, string n, int ca[5], int ese[5], double cr[5]) {
        rollNo = r;
        name = n;
        for (int i = 0; i < 5; i++) {
            internalMarks[i] = ca[i];
            endSemMarks[i] = ese[i];
            credits[i] = cr[i];
        }
        calculateCollegeResult();
    }

    string getRollNo() const { return rollNo; }
    double getSgpa() const { return sgpa; }

    string toJSON() const {
        stringstream ssPct, ssSgpa, ssTotCr, ssTotCp;
        ssPct << fixed << setprecision(2) << percentage;
        ssSgpa << fixed << setprecision(2) << sgpa;
        ssTotCr << fixed << setprecision(1) << totalCredits;
        ssTotCp << fixed << setprecision(1) << totalCreditPoints;

        string caArr = "[", eseArr = "[", totArr = "[", crArr = "[", grArr = "[", gpArr = "[", cpArr = "[";
        for (int i = 0; i < 5; i++) {
            stringstream sCr, sCp;
            sCr << fixed << setprecision(1) << credits[i];
            sCp << fixed << setprecision(1) << creditPoints[i];

            caArr += to_string(internalMarks[i]) + (i < 4 ? "," : "]");
            eseArr += to_string(endSemMarks[i]) + (i < 4 ? "," : "]");
            totArr += to_string(totalSubMarks[i]) + (i < 4 ? "," : "]");
            crArr += sCr.str() + (i < 4 ? "," : "]");
            grArr += "\"" + subGrades[i] + "\"" + (i < 4 ? "," : "]");
            gpArr += to_string(gradePoints[i]) + (i < 4 ? "," : "]");
            cpArr += sCp.str() + (i < 4 ? "," : "]");
        }

        return "{\"rollNo\":\"" + rollNo + "\","
               "\"name\":\"" + name + "\","
               "\"internalMarks\":" + caArr + ","
               "\"endSemMarks\":" + eseArr + ","
               "\"marks\":" + totArr + ","
               "\"credits\":" + crArr + ","
               "\"subGrades\":" + grArr + ","
               "\"gradePoints\":" + gpArr + ","
               "\"creditPoints\":" + cpArr + ","
               "\"total\":" + to_string(grandTotal) + ","
               "\"percentage\":" + ssPct.str() + ","
               "\"totalCredits\":" + ssTotCr.str() + ","
               "\"totalCreditPoints\":" + ssTotCp.str() + ","
               "\"sgpa\":" + ssSgpa.str() + ","
               "\"grade\":\"" + overallGrade + "\","
               "\"status\":\"" + status + "\"}";
    }
};

// Merge Sort by SGPA (O(n log n))
void merge(vector<Student>& arr, int left, int mid, int right) {
    int n1 = mid - left + 1;
    int n2 = right - mid;
    vector<Student> L, R;
    for (int i = 0; i < n1; i++) L.push_back(arr[left + i]);
    for (int j = 0; j < n2; j++) R.push_back(arr[mid + 1 + j]);

    int i = 0, j = 0, k = left;
    while (i < n1 && j < n2) {
        if (L[i].getSgpa() >= R[j].getSgpa()) arr[k++] = L[i++];
        else arr[k++] = R[j++];
    }
    while (i < n1) arr[k++] = L[i++];
    while (j < n2) arr[k++] = R[j++];
}

void mergeSort(vector<Student>& arr, int left, int right) {
    if (left >= right) return;
    int mid = left + (right - left) / 2;
    mergeSort(arr, left, mid);
    mergeSort(arr, mid + 1, right);
    merge(arr, left, mid, right);
}

// Helper to parse comma-separated ints/doubles
void parseInts(const string& str, int out[5]) {
    stringstream ss(str);
    string tok;
    for (int i = 0; i < 5 && getline(ss, tok, ','); i++) out[i] = stoi(tok);
}

void parseDoubles(const string& str, double out[5]) {
    stringstream ss(str);
    string tok;
    for (int i = 0; i < 5 && getline(ss, tok, ','); i++) out[i] = stod(tok);
}

int main(int argc, char* argv[]) {
    if (argc < 2) return 0;
    string command = argv[1];

    // calc <rollNo> <name> <ca1..5> <ese1..5> <cr1..5>
    if (command == "calc" && argc == 7) {
        int ca[5] = {0}, ese[5] = {0};
        double cr[5] = {0};
        parseInts(argv[4], ca);
        parseInts(argv[5], ese);
        parseDoubles(argv[6], cr);

        Student s(argv[2], argv[3], ca, ese, cr);
        cout << s.toJSON() << endl;
        return 0;
    }

    // Read stdin: rollNo|name|ca1..5|ese1..5|cr1..5
    vector<Student> records;
    string line;
    while (getline(cin, line)) {
        if (line.empty()) continue;
        stringstream ss(line);
        string roll, name, caStr, eseStr, crStr;
        getline(ss, roll, '|');
        getline(ss, name, '|');
        getline(ss, caStr, '|');
        getline(ss, eseStr, '|');
        getline(ss, crStr, '|');

        int ca[5] = {0}, ese[5] = {0};
        double cr[5] = {0};
        parseInts(caStr, ca);
        parseInts(eseStr, ese);
        parseDoubles(crStr, cr);
        records.push_back(Student(roll, name, ca, ese, cr));
    }

    if (command == "list") {
        bool sortRank = (argc == 3 && string(argv[2]) == "rank");
        if (sortRank && !records.empty()) {
            mergeSort(records, 0, records.size() - 1);
        }
        cout << "[";
        for (size_t i = 0; i < records.size(); i++) {
            cout << records[i].toJSON() << (i + 1 < records.size() ? "," : "");
        }
        cout << "]" << endl;
    } else if (command == "search" && argc == 3) {
        string targetRoll = argv[2];
        for (const auto& s : records) {
            if (s.getRollNo() == targetRoll) {
                cout << s.toJSON() << endl;
                return 0;
            }
        }
        cout << "{\"error\":\"Student not found\"}" << endl;
    }

    return 0;
}