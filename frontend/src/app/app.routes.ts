import { Routes } from '@angular/router';
import { AdmissionComponent } from './features/admission/admission.component';
import { DailyCollectionComponent } from './features/collections/daily-collection.component';
import { BranchDueReportComponent } from './features/due-report/branch-due-report.component';
import { SetupComponent } from './features/setup/setup.component';
import { StudentDetailsComponent } from './features/student-details/student-details.component';
import { StudentListComponent } from './features/students/student-list.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'students' },
  { path: 'setup', component: SetupComponent, title: 'Setup (Admin) · সেটআপ' },
  { path: 'admission', component: AdmissionComponent, title: 'Admission · ভর্তি' },
  { path: 'students', component: StudentListComponent, title: 'Students · শিক্ষার্থী তালিকা' },
  { path: 'students/:studentId', component: StudentDetailsComponent, title: 'Student Details · শিক্ষার্থীর হিসাব' },
  { path: 'collections', component: DailyCollectionComponent, title: 'Daily Collection · দৈনিক কালেকশন' },
  { path: 'due-report', component: BranchDueReportComponent, title: 'Due Report · বকেয়া রিপোর্ট' },
  { path: '**', redirectTo: 'students' },
];
