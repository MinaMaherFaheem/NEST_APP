import { RoleEnum } from '../../common'

export const endpoint = {
    createUser:[RoleEnum.user],
    createAdmins:[RoleEnum.admin, RoleEnum.superAdmin],
}