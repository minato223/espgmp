export interface EmployeeModel {
    id: number;
    name: string;
    lastname: string;
    job: string;
    email: string;
    hiringDate: string; // ISO string
  }
  
  export interface EmployeeModelCollection {
    "@context": string;
    "@id": string;
    "@type": string;
    totalItems: number;
    member: EmployeeModel[];
  }
  