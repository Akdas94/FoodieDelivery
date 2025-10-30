export interface Address {
  type: string;
  fullAddress: string;
  isDefault?: boolean;
}

export interface User {
  id?: number;
  name: string;
  email: string;
  phone: string;
  password: string;
  termsAccepted: boolean;
  address: Address[]
}
