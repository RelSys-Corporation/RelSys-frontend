export enum SystemEntities {
  ROLE = 'ROLE',
  PERMISSION = 'PERMISSION',
  SALE = 'SALE',
  USER_COMPANIES = 'USER_COMPANIES',
  PERSON = 'PERSON',
  WAREHOUSE = 'WAREHOUSE',
  PRODUCT = 'PRODUCT',
  WAREHOUSE_LOCATION = 'WAREHOUSE_LOCATION',
  USER = 'USER',
  COMPANY = 'COMPANY',
}

interface EntityMap {
  key: SystemEntities;
  label: string;
  route: string;
  url: string;
  icon: string;
}

export const entitiesMap: EntityMap[] = [
  {
    key: SystemEntities.ROLE,
    label: 'Cargo',
    route: '/auth/role',
    url: '/role',
    icon: 'assignment_ind',
  },
  {
    key: SystemEntities.USER,
    label: 'Usuário',
    route: '/auth/user',
    url: '/user',
    icon: 'person',
  },
];
