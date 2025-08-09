import { get, post, patch, del } from "./apiClient";
import type { EmployeeModel, EmployeeModelCollection } from "../models/employee_model";

const baseEndpoint = "/employees";

export async function fetchEmployees(): Promise<EmployeeModelCollection> {
  return await get<EmployeeModelCollection>(baseEndpoint);
}

export async function fetchEmployee(id: number): Promise<EmployeeModel> {
  return await get<EmployeeModel>(`${baseEndpoint}/${id}`);
}

export async function createEmployee(data: Omit<EmployeeModel, "id">): Promise<EmployeeModel> {
  return await post<EmployeeModel, Omit<EmployeeModel, "id">>(baseEndpoint, data);
}

export async function updateEmployee(id: number, data: Partial<EmployeeModel>): Promise<EmployeeModel> {
  return await patch<EmployeeModel, Partial<EmployeeModel>>(`${baseEndpoint}/${id}`, data);
}

export async function deleteEmployee(id: number): Promise<void> {
  await del<void>(`${baseEndpoint}/${id}`);
}
