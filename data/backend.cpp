#include <iostream>
#include <fstream>
#include <vector>
#include <string>
#include <sstream>
using namespace std;

struct Student {
    string urn;
    string name;
    string cls;
};

vector<Student> students;

// Load students from file
void loadStudents() {
    students.clear();
    ifstream file("students.txt");
    string line;
    while (getline(file, line)) {
        stringstream ss(line);
        Student s;
        getline(ss, s.urn, ',');
        getline(ss, s.name, ',');
        getline(ss, s.cls, ',');
        students.push_back(s);
    }
}

// Save student to file
void addStudent() {
    Student s;
    cout << "\nEnter URN: ";
    cin >> s.urn;
    cout << "Enter Name: ";
    cin >> s.name;
    cout << "Enter Class: ";
    cin >> s.cls;

    ofstream file("students.txt", ios::app);
    file << s.urn << "," << s.name << "," << s.cls << "\n";
    file.close();

    cout << "\nStudent added successfully!\n";
}

// Display all students
void viewStudents() {
    loadStudents();
    cout << "\n--- Student List ---\n";
    for (auto &s : students) {
        cout << s.urn << "   |   " << s.name << "   |   " << s.cls << "\n";
    }
}

// Mark attendance
void markAttendance() {
    loadStudents();
    string date;
    cout << "\nEnter date (YYYY-MM-DD): ";
    cin >> date;

    ofstream file("attendance.txt", ios::app);
    file << date << "|";

    cout << "Enter attendance (1 = Present, 0 = Absent)\n\n";

    for (auto &s : students) {
        int att;
        cout << s.name << " (" << s.urn << "): ";
        cin >> att;
        file << s.urn << ":" << att << ",";
    }
    file << "\n";
    file.close();

    cout << "\nAttendance saved!\n";
}

// View attendance by date
void viewAttendanceByDate() {
    string date;
    cout << "\nEnter date to view (YYYY-MM-DD): ";
    cin >> date;

    ifstream file("attendance.txt");
    string line;

    while (getline(file, line)) {
        if (line.find(date) == 0) {
            cout << "\nAttendance on " << date << ":\n";
            cout << line << "\n";
            return;
        }
    }
    cout << "\nNo attendance found for this date.\n";
}

// Search by last 3 digits of URN
void searchStudent() {
    loadStudents();
    string digits;
    cout << "\nEnter last 3 digits of URN: ";
    cin >> digits;

    for (auto &s : students) {
        if (s.urn.substr(s.urn.size() - 3) == digits) {
            cout << "\nStudent Found!\n";
            cout << "URN: " << s.urn << "\nName: " << s.name << "\nClass: " << s.cls << "\n";
            return;
        }
    }
    cout << "No student found with these digits.\n";
}

int main() {
    int choice;

    while (true) {
        cout << "\n====== BACKEND MENU ======\n";
        cout << "1. Add Student\n";
        cout << "2. View Students\n";
        cout << "3. Mark Attendance\n";
        cout << "4. View Attendance by Date\n";
        cout << "5. Search Student by URN\n";
        cout << "6. Exit\n";
        cout << "Enter choice: ";
        cin >> choice;

        switch (choice) {
            case 1: addStudent(); break;
            case 2: viewStudents(); break;
            case 3: markAttendance(); break;
            case 4: viewAttendanceByDate(); break;
            case 5: searchStudent(); break;
            case 6: return 0;
            default: cout << "Invalid choice!\n";
        }
    }
}