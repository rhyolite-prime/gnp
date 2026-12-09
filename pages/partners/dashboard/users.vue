<template>
  <div>
    <div class="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        <h2 class="text-2xl font-bold text-slate-900 tracking-tight">User Management</h2>
        <p class="text-sm text-slate-500 mt-1">Manage team members, roles, and access permissions for your portal.</p>
      </div>
      <div>
        <button v-if="activeTab === 'users'" @click="openUserModal" class="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-primary-600 text-white font-bold hover:bg-primary-700 transition-colors shadow-sm text-sm">
          <UserPlusIcon class="w-5 h-5 mr-2" />
          Invite User
        </button>
        <button v-if="activeTab === 'roles'" @click="openRoleModal" class="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-primary-600 text-white font-bold hover:bg-primary-700 transition-colors shadow-sm text-sm">
          <ShieldCheckIcon class="w-5 h-5 mr-2" />
          Create Role
        </button>
      </div>
    </div>

    <!-- Tabs -->
    <div class="mb-6 flex border-b border-slate-200">
      <button
        @click="activeTab = 'roles'"
        :class="['px-6 py-3 font-bold text-sm border-b-2 transition-colors', activeTab === 'roles' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300']"
      >
        Roles
      </button>
      <button
        @click="activeTab = 'users'"
        :class="['px-6 py-3 font-bold text-sm border-b-2 transition-colors', activeTab === 'users' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300']"
      >
        Users
      </button>
    </div>

    <!-- Roles Tab -->
    <div v-if="activeTab === 'roles'" class="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden flex flex-col mb-8">
       <!-- Roles Header -->
       <div class="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white">
         <div>
           <h3 class="text-lg font-bold text-slate-900 tracking-tight">Roles</h3>
         </div>
         <div class="relative max-w-xs w-full">
           <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
             <MagnifyingGlassIcon class="w-5 h-5 text-slate-400" />
           </div>
           <input type="text" placeholder="Search roles..." class="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border-slate-200 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all" />
         </div>
      </div>

      <!-- Roles Table -->
      <div class="overflow-x-auto">
         <table class="w-full text-left border-collapse">
           <thead>
             <tr class="bg-slate-50/80 border-b border-slate-100 text-slate-500 text-xs uppercase tracking-wider font-bold">
               <th class="px-6 py-4">Role Name</th>
               <th class="px-6 py-4">Description</th>
               <th class="px-6 py-4">Permissions Count</th>
               <th class="px-6 py-4 text-right">Actions</th>
             </tr>
           </thead>
            <tbody class="divide-y divide-slate-100">
              <!-- Loading State -->
              <tr v-if="isRoleShimmerLoading" v-for="i in 5" :key="'loader-' + i" class="animate-pulse">
                <td class="px-6 py-4">
                  <div class="h-4 bg-slate-100 rounded w-32"></div>
                </td>
                <td class="px-6 py-4">
                  <div class="h-4 bg-slate-100 rounded w-48"></div>
                </td>
                <td class="px-6 py-4">
                  <div class="h-6 bg-slate-50 rounded-full w-24"></div>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex items-center justify-end space-x-2">
                    <div class="w-9 h-9 bg-slate-100 rounded-xl"></div>
                    <div class="w-9 h-9 bg-slate-100 rounded-xl"></div>
                  </div>
                </td>
              </tr>

              <!-- Data State -->
              <template v-else>
                <tr v-for="role in roleList" :key="role.id" class="hover:bg-slate-50 transition-colors group">
                  <td class="px-6 py-4">
                    <p class="text-sm font-bold text-slate-900">{{ role.name }}</p>
                  </td>
                  <td class="px-6 py-4">
                    <p class="text-sm text-slate-600 line-clamp-1">{{ role.description }}</p>
                  </td>
                  <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border bg-blue-50 text-blue-700 border-blue-100">
                      {{ role.permissions?.length || 0 }} Permissions
                    </span>
                  </td>
                  <td class="px-6 py-4 text-right">
                    <div class="flex items-center justify-end space-x-2">
                      <button @click="editRole(role)" class="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-colors" title="Edit Role">
                        <PencilSquareIcon class="w-5 h-5" />
                      </button>
                      <button @click="deleteRole(role.id)" class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors" title="Delete Role">
                        <TrashIcon class="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
                <tr v-if="roleList.length === 0">
                  <td colspan="4" class="px-6 py-8 text-center text-slate-500 text-sm font-medium">No roles found. Create one to get started.</td>
                </tr>
              </template>
            </tbody>
         </table>
      </div>
    </div>

    <!-- Users Tab -->
    <div v-if="activeTab === 'users'" class="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden flex flex-col mb-8">
      <div class="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white">
         <div>
           <h3 class="text-lg font-bold text-slate-900 tracking-tight">Administrators & Staff</h3>
         </div>
         <div class="relative max-w-xs w-full">
           <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
             <MagnifyingGlassIcon class="w-5 h-5 text-slate-400" />
           </div>
           <input type="text" placeholder="Search users..." class="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border-slate-200 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all" />
         </div>
      </div>

      <div class="overflow-x-auto">
         <table class="w-full text-left border-collapse">
           <thead>
             <tr class="bg-slate-50/80 border-b border-slate-100 text-slate-500 text-xs uppercase tracking-wider font-bold">
               <th class="px-6 py-4">User</th>
               <th class="px-6 py-4">Phone No</th>
               <th class="px-6 py-4">Role</th>
               <th class="px-6 py-4">Status</th>
               <th class="px-6 py-4 text-right">Actions</th>
             </tr>
           </thead>
           <tbody class="divide-y divide-slate-100">
             <!-- Loading State -->
             <tr v-if="isUserShimmerLoading" v-for="i in 5" :key="'user-loader-' + i" class="animate-pulse">
               <td class="px-6 py-4">
                 <div class="flex items-center">
                   <div class="w-10 h-10 rounded-full bg-slate-100"></div>
                   <div class="ml-4 space-y-2">
                     <div class="h-4 bg-slate-100 rounded w-32"></div>
                     <div class="h-3 bg-slate-100 rounded w-48"></div>
                   </div>
                 </div>
               </td>
               <td class="px-6 py-4">
                 <div class="h-6 bg-slate-50 rounded-lg w-20"></div>
               </td>
               <td class="px-6 py-4">
                 <div class="h-6 bg-slate-50 rounded-full w-24"></div>
               </td>
               <td class="px-6 py-4 text-right">
                 <div class="flex items-center justify-end space-x-2">
                   <div class="w-9 h-9 bg-slate-100 rounded-xl"></div>
                   <div class="w-9 h-9 bg-slate-100 rounded-xl"></div>
                 </div>
               </td>
             </tr>

             <!-- Data State -->
             <template v-else>
               <tr v-for="user in userList" :key="user.id" class="hover:bg-slate-50 transition-colors group">
                 <td class="px-6 py-4">
                   <div class="flex items-center">
                     <div class="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-sm shadow-md">
                       {{ user.firstName?.charAt(0) }}{{ user.lastName?.charAt(0) }}
                     </div>
                     <div class="ml-4">
                       <p class="flex items-center gap-2 text-sm font-bold text-slate-900">
                         {{ user.firstName }} {{ user.lastName }}
                         <span v-if="isCurrentUser(user)" class="rounded-md bg-primary-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-700">You</span>
                       </p>
                       <p class="text-xs text-slate-500 font-medium">{{ user.email }}</p>
                     </div>
                   </div>
                 </td>
                 <td class="px-6 py-4">
                   <span class="inline-flex items-center px-2.5 py-1 text-xs font-bold">
                     {{ user.phoneNumber }}
                   </span>
                 </td>
                 <td class="px-6 py-4">
                   <span class="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold border bg-slate-100 text-slate-700 border-slate-200">
                     {{ Array.isArray(user.roles) ? user.roles.length : 0 }} Roles
                   </span>
                 </td>
                 <td class="px-6 py-4">
                   <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border bg-green-50 text-green-700 border-green-200">
                     Active
                   </span>
                 </td>
                 <td class="px-6 py-4 text-right">
                   <div class="flex items-center justify-end space-x-2">
                     <button @click="editUser(user)" class="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-colors" title="Edit User">
                       <PencilSquareIcon class="w-5 h-5" />
                     </button>
                     <button
                       v-if="!isCurrentUser(user)"
                       @click="deleteUser(user.id)"
                       class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                       title="Delete User"
                     >
                       <TrashIcon class="w-5 h-5" />
                     </button>
                     <!-- Signed-in admins cannot remove their own account -->
                     <button
                       v-else
                       type="button"
                       disabled
                       class="p-2 text-slate-300 rounded-xl cursor-not-allowed"
                       title="You cannot delete your own account"
                       aria-label="You cannot delete your own account"
                     >
                       <TrashIcon class="w-5 h-5" />
                     </button>
                   </div>
                 </td>
               </tr>
               <tr v-if="userList.length === 0">
                 <td colspan="4" class="px-6 py-8 text-center text-slate-500 text-sm font-medium">No users found. Invite someone to get started.</td>
               </tr>
             </template>
           </tbody>
         </table>
      </div>
    </div>

    <!-- Add/Edit User Modal (Admin-style) -->
    <TransitionRoot as="template" :show="isUserModalOpen">
      <Dialog as="div" class="relative z-50" @close="closeUserModal">
        <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0" enter-to="opacity-100" leave="ease-in duration-200" leave-from="opacity-100" leave-to="opacity-0">
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        </TransitionChild>

        <div class="fixed inset-0 z-10 w-screen overflow-y-auto">
          <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
            <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95" enter-to="opacity-100 translate-y-0 sm:scale-100" leave="ease-in duration-200" leave-from="opacity-100 translate-y-0 sm:scale-100" leave-to="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95">
              <DialogPanel class="relative transform overflow-hidden rounded-xl bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-2xl">

                <div class="bg-gray-50 px-4 py-4 border-b border-gray-200 sm:px-6 flex items-center justify-between">
                  <DialogTitle as="h3" class="text-lg font-semibold leading-6 text-gray-900">
                    {{ editingUser ? 'Edit User' : 'Invite New User' }}
                  </DialogTitle>
                  <button type="button" class="text-gray-400 hover:text-gray-500" @click="closeUserModal">
                    <XMarkIcon class="h-6 w-6" aria-hidden="true" />
                  </button>
                </div>

                <form @submit.prevent="saveUser">
                  <div class="px-6 py-6 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">

                    <div class="grid grid-cols-2 gap-4">
                      <div>
                        <label class="block text-sm font-medium leading-6 text-gray-900">First name <span class="text-red-500">*</span></label>
                        <div class="mt-2">
                          <input type="text" v-model="userForm.firstName" required class="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6" />
                        </div>
                      </div>
                      <div>
                        <label class="block text-sm font-medium leading-6 text-gray-900">Last name <span class="text-red-500">*</span></label>
                        <div class="mt-2">
                          <input type="text" v-model="userForm.lastName" required class="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6" />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label class="block text-sm font-medium leading-6 text-gray-900">Username <span class="text-gray-400 font-normal text-xs">(auto-generated if left blank)</span></label>
                      <div class="mt-2">
                        <input type="text" v-model="userForm.username" placeholder="e.g. john_doe_123" class="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6" />
                      </div>
                    </div>

                    <div>
                      <label class="block text-sm font-medium leading-6 text-gray-900">Email address <span class="text-red-500">*</span></label>
                      <div class="mt-2">
                        <input type="email" v-model="userForm.email" required class="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6" />
                      </div>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                      <div>
                        <label class="block text-sm font-medium leading-6 text-gray-900">Phone Number</label>
                        <div class="mt-2">
                          <input type="tel" v-model="userForm.phoneNumber" class="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6" />
                        </div>
                      </div>
                      <div v-if="!editingUser">
                        <label class="block text-sm font-medium leading-6 text-gray-900">Password <span class="text-red-500">*</span></label>
                        <div class="mt-2">
                          <input type="password" v-model="userForm.password" required class="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6" />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label class="block text-sm font-medium leading-6 text-gray-900">Country <span class="text-red-500">*</span></label>
                      <div class="mt-2">
                        <select v-model="userForm.country" class="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6">
                          <option v-for="c in countries" :key="c" :value="c">{{ c }}</option>
                        </select>
                      </div>
                    </div>

                    <!-- Role selection (Admin-style checklist) -->
                    <div class="border-t border-gray-200 pt-6 mt-6">
                      <label class="block text-sm font-bold leading-6 text-gray-900 mb-2">Roles <span class="text-red-500">*</span></label>
                      <div class="rounded-lg border border-gray-200 bg-gray-50 shadow-sm overflow-hidden divide-y divide-gray-100 max-h-[250px] overflow-y-auto p-3 space-y-1">
                        <div
                          v-for="role in roleList"
                          :key="role.id"
                          class="flex items-center py-2 px-2 hover:bg-gray-100 rounded-md transition-colors"
                        >
                          <input
                            type="checkbox"
                            :id="`role-${role.id}`"
                            :checked="userForm.selectedRoleIds.includes(role.id)"
                            @change="toggleRoleSelection(role)"
                            class="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-600 transition-all cursor-pointer"
                          />
                          <label
                            :for="`role-${role.id}`"
                            class="text-sm font-semibold text-gray-700 hover:text-gray-900 cursor-pointer select-none ml-3"
                          >
                            {{ role.name }}
                          </label>
                        </div>

                        <div v-if="roleList.length === 0" class="text-center py-8 text-sm text-gray-400 italic">
                          No roles found. Create a role first.
                        </div>
                      </div>
                    </div>
                  </div>

                  <div class="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6 border-t border-gray-200">
                    <button
                      type="submit"
                      class="inline-flex w-full justify-center items-center gap-2 rounded-md bg-primary-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-500 disabled:opacity-60 disabled:cursor-not-allowed sm:ml-3 sm:w-auto"
                      :disabled="isSaving || !userForm.firstName || !userForm.lastName || !userForm.email || (!editingUser && !userForm.password)"
                    >
                      <svg
                        v-if="isSaving"
                        class="h-4 w-4 animate-spin text-white stroke-current"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke-width="4" />
                        <path class="opacity-75 fill-current" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                      </svg>
                      <span>{{ isSaving ? 'Saving...' : (editingUser ? 'Update User' : 'Invite User') }}</span>
                    </button>
                    <button type="button" class="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto" @click="closeUserModal">Cancel</button>
                  </div>
                </form>

              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </TransitionRoot>

    <!-- Add/Edit Role Modal (Admin-style with Permissions Configuration) -->
    <TransitionRoot as="template" :show="isRoleModalOpen">
      <Dialog as="div" class="relative z-50" @close="closeRoleModal">
        <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0" enter-to="opacity-100" leave="ease-in duration-200" leave-from="opacity-100" leave-to="opacity-0">
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        </TransitionChild>

        <div class="fixed inset-0 z-10 w-screen overflow-y-auto">
          <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
            <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95" enter-to="opacity-100 translate-y-0 sm:scale-100" leave="ease-in duration-200" leave-from="opacity-100 translate-y-0 sm:scale-100" leave-to="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95">
              <DialogPanel class="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-5xl sm:p-6">

                <!-- Header -->
                <div class="mb-6">
                  <DialogTitle as="h3" class="text-lg font-semibold leading-6 text-gray-900">
                    {{ editingRole ? 'Edit Role' : 'Create Role' }}
                  </DialogTitle>
                  <p class="mt-1 text-sm text-gray-500">
                    {{ editingRole ? 'Update the role name, description, and permissions.' : 'Define a new role with a name, description, and permissions.' }}
                  </p>
                </div>

                <form @submit.prevent="saveRole" class="space-y-5">
                  <!-- Name -->
                  <div>
                    <label for="role-name" class="block text-sm font-medium leading-6 text-gray-900">
                      Role Name <span class="text-red-500">*</span>
                    </label>
                    <div class="mt-2">
                      <input
                        id="role-name"
                        type="text"
                        v-model="roleForm.name"
                        required
                        placeholder="e.g. Content Editor"
                        class="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
                      />
                    </div>
                  </div>

                  <!-- Description -->
                  <div>
                    <label for="role-description" class="block text-sm font-medium leading-6 text-gray-900">
                      Description
                    </label>
                    <div class="mt-2">
                      <textarea
                        id="role-description"
                        v-model="roleForm.description"
                        rows="3"
                        placeholder="Brief description of this role's responsibilities..."
                        class="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6 resize-none"
                      />
                    </div>
                  </div>

                  <!-- Permissions Configuration -->
                  <div class="mt-8 pt-6 border-t border-gray-200">
                    <div class="sm:flex sm:items-center sm:justify-between mb-4">
                      <div>
                        <h3 class="text-lg font-medium leading-6 text-gray-900">Permissions Configuration</h3>
                        <p class="mt-1 text-sm text-gray-500">Toggle granular permissions. Checked cards indicate assigned permissions.</p>
                      </div>
                      <div class="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
                        <button
                          type="button"
                          @click="toggleAllPermissions"
                          class="inline-flex rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 transition-colors"
                        >
                          {{ areAllPermissionsSelected ? 'Deselect All' : 'Select All' }}
                        </button>
                      </div>
                    </div>

                    <!-- Search -->
                    <div class="relative rounded-md shadow-sm mb-6">
                      <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <MagnifyingGlassIcon class="h-5 w-5 text-gray-400" aria-hidden="true" />
                      </div>
                      <input
                        type="text"
                        v-model="permissionSearchQuery"
                        class="block w-full rounded-md border-0 py-2.5 pl-10 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
                        placeholder="Search permissions by name or concept (e.g., 'publish')..."
                      />
                    </div>

                    <!-- Groups List -->
                    <div class="space-y-6 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                      <div v-for="group in filteredPermissionGroups" :key="group.systemName" class="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                        <!-- Group Header -->
                        <div class="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-4 py-3 sm:px-6">
                          <div class="flex items-center gap-3">
                            <div class="h-2 w-2 rounded-full bg-primary-600"></div>
                            <h4 class="text-base font-bold text-gray-900">{{ group.friendlyName }}</h4>
                            <span class="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700 ring-1 ring-inset ring-primary-700/10">
                              {{ getActiveCount(group) }} / {{ group.subPermissions.length }} active
                            </span>
                          </div>
                          <button
                            type="button"
                            @click="toggleGroup(group)"
                            class="text-sm font-semibold text-primary-600 hover:text-primary-500"
                          >
                            {{ isGroupFullySelected(group) ? 'Deselect Group' : 'Select Group' }}
                          </button>
                        </div>

                        <!-- Sub Permissions Grid -->
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 sm:p-6">
                          <label
                            v-for="sub in group.subPermissions"
                            :key="sub.id"
                            class="relative flex cursor-pointer rounded-lg border bg-white p-4 shadow-sm hover:bg-gray-50 focus:outline-none transition-all"
                            :class="[roleForm.permissions.includes(sub.systemName) ? 'border-primary-600 ring-1 ring-primary-600' : 'border-gray-200']"
                          >
                            <div class="flex w-full items-start">
                              <div class="flex h-6 items-center">
                                <input
                                  type="checkbox"
                                  :value="sub.systemName"
                                  :checked="roleForm.permissions.includes(sub.systemName)"
                                  @change="toggleSubPermission(group.systemName, sub.systemName)"
                                  class="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-600"
                                />
                              </div>
                              <div class="ml-3 flex flex-col">
                                <span class="block text-sm font-medium" :class="[roleForm.permissions.includes(sub.systemName) ? 'text-primary-900' : 'text-gray-900']">
                                  {{ sub.friendlyName }}
                                </span>
                                <span class="block text-xs mt-1 text-gray-500">
                                  {{ sub.systemName }}
                                </span>
                              </div>
                            </div>
                          </label>
                        </div>
                      </div>

                      <div v-if="filteredPermissionGroups.length === 0" class="text-center py-12">
                        <p class="text-sm text-gray-500">No permissions found matching your search.</p>
                      </div>
                    </div>
                  </div>

                  <!-- Footer actions -->
                  <div class="mt-6 flex items-center justify-end gap-x-3 pt-4 border-t border-gray-100">
                    <button
                      type="button"
                      @click="closeRoleModal"
                      :disabled="isSaving"
                      class="text-sm font-semibold leading-6 text-gray-900 px-4 py-2 hover:bg-gray-50 rounded-md transition-colors disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      :disabled="isSaving || !roleForm.name.trim()"
                      class="inline-flex items-center rounded-md bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      <svg v-if="isSaving" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      {{ isSaving ? 'Saving...' : (editingRole ? 'Save Changes' : 'Create Role') }}
                    </button>
                  </div>
                </form>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </TransitionRoot>

  </div>
</template>

<script setup lang="ts">

import {
  UserPlusIcon,
  MagnifyingGlassIcon,
  ShieldCheckIcon,
  PencilSquareIcon,
  TrashIcon,
  XMarkIcon
} from '@heroicons/vue/24/outline'
import { Dialog, DialogPanel, DialogTitle, TransitionChild, TransitionRoot } from '@headlessui/vue'
import { usePartnerAuthStore } from '~/stores/partner-auth'
import type { Role, AdminUser, Permission } from "~/models";
import { isEmpty, debounce } from "lodash-es";

const partnerAuthStore = usePartnerAuthStore();
const { $toast } = useNuxtApp();

definePageMeta({
  middleware: ['partner-auth']
})

const partnerDomain = computed(() => {
  const name = partnerAuthStore.partnerName || partnerAuthStore.partner?.partnerName || 'Organization'
  return name.toLowerCase().replace(/\s+/g, '') + '.com'
})

// Tab State
const activeTab = ref('roles')
const isSaving = ref(false);
const isRoleShimmerLoading = ref(true);
const isUserShimmerLoading = ref(true);

const router = useRouter();
const route = useRoute();

const roleFilters = reactive({
  query: '',
  pageNo: 1,
  pageSize: 10,
});


const userFilters = reactive({
  query: '',
  pageNo: 1,
  pageSize: 10,
});

const rolePaginationParams = reactive({
  totalPages: 0,
  totalCount: 0,
  lowerBound: 0,
  upperBound: 0
});

const userPaginationParams = reactive({
  totalPages: 0,
  totalCount: 0,
  lowerBound: 0,
  upperBound: 0
});

const roleList = ref<Role[]>([]);
const userList = ref<AdminUser[]>([]);
const permissionList = ref<Permission[]>([]);

const onRolePageChange = async (pageNumber: number) => {
  roleFilters.pageNo = pageNumber;

  const filteredQuery = filterQueryParams({
    ...route.query,
    rolePageNo: roleFilters.pageNo,
    roleQuery: roleFilters.query
  });

  router.replace({ name: route.name ?? '', query: filteredQuery });

  await getPaginatedRoles();
};

const onUserPageChange = async (pageNumber: number) => {
  userFilters.pageNo = pageNumber;

  const filteredQuery = filterQueryParams({
    ...route.query,
    userPageNo: userFilters.pageNo,
    userQuery: userFilters.query
  });

  router.replace({ name: route.name ?? '', query: filteredQuery });

  await getPaginatedUsers();
};

const getPermissions = async () => {

    try {

        permissionList.value = await getPartnerAdminPermissions();

    } catch (error) {
        $toast.error('Unable to fetch permissions !');
    }

 }

const getPaginatedRoles = async () => {

    isRoleShimmerLoading.value = true;

    try {

        let result = await getPartnerRoles(roleFilters);

        roleList.value = result.data;

        rolePaginationParams.totalPages = result.totalPages;
        rolePaginationParams.totalCount = result.totalCount;
        rolePaginationParams.lowerBound = result.lowerBound;
        rolePaginationParams.upperBound = result.upperBound;

    } catch (error) {
        $toast.error('Unable to fetch partner roles !');
    } finally {
        isRoleShimmerLoading.value = false;
    }

}

const getPaginatedUsers = async () => {

    isUserShimmerLoading.value = true;

    try {

        let result = await getPartnerAdminUsers(userFilters);

        userList.value = result.data;

        userPaginationParams.totalPages = result.totalPages;
        userPaginationParams.totalCount = result.totalCount;
        userPaginationParams.lowerBound = result.lowerBound;
        userPaginationParams.upperBound = result.upperBound;

    } catch (error) {
        $toast.error('Unable to fetch partner users !');
    } finally {
        isUserShimmerLoading.value = false;
    }

}


 /**
  * True when the row belongs to the admin currently signed in. Compared by
  * partner user id and, as a fallback, by email — the platform stores the
  * signed-in id on the partner profile while the list endpoint exposes `id`.
  */
 const isCurrentUser = (user: AdminUser) => {
  const currentId = partnerAuthStore.partnerUserId || partnerAuthStore.partner?.partnerUserId;
  if (currentId && user.id && String(user.id).toLowerCase() === String(currentId).toLowerCase()) {
    return true;
  }

  const currentEmail = (partnerAuthStore.partnerEmail || partnerAuthStore.partner?.partnerEmail || '').toLowerCase();
  return !!currentEmail && !!user.email && user.email.toLowerCase() === currentEmail;
 }

 const deleteUser =  async (id: string) => {

  // Hard guard: never allow an admin to delete their own account, even if the
  // delete button is reached some other way (keyboard, devtools, stale render).
  const targetUser = userList.value.find(user => String(user.id) === String(id));
  if (targetUser && isCurrentUser(targetUser)) {
    $toast.error('You cannot delete your own account.');
    return;
  }

  const currentId = partnerAuthStore.partnerUserId || partnerAuthStore.partner?.partnerUserId;
  if (currentId && String(id).toLowerCase() === String(currentId).toLowerCase()) {
    $toast.error('You cannot delete your own account.');
    return;
  }

try {

    let isSuccessful = await deletePartnerAdminUser(id);

    if (isSuccessful) {
      $toast.success('User deleted successfully!');
       await getPaginatedUsers();
    } else {
      $toast.error('Failed to delete user');
    }

  } catch (error) {
    $toast.error('An error occurred while deleting user');
  }

}

// User Modal State
const isUserModalOpen = ref(false)
const editingUser = ref<AdminUser | null>(null)
const userForm = ref({
  firstName: '',
  lastName: '',
  username: '',
  email: '',
  phoneNumber: '',
  password: '',
  country: 'Ghana',
  selectedRoleIds: [] as string[]
})

const countries = [
  'Ghana',
  'Nigeria',
  'United Kingdom',
  'United States',
  'Canada',
  'Germany',
  'South Africa',
  'Kenya'
]

const generateUsername = (firstName: string, lastName: string): string => {
  const rand = Math.floor(100 + Math.random() * 900)
  return `${firstName}_${lastName}_${rand}`.toLowerCase().replace(/\s+/g, '')
}

const toggleRoleSelection = (role: Role) => {
  const isCurrentlySelected = userForm.value.selectedRoleIds.includes(role.id)
  if (isCurrentlySelected) {
    userForm.value.selectedRoleIds = userForm.value.selectedRoleIds.filter(id => id !== role.id)
  } else {
    userForm.value.selectedRoleIds = [...userForm.value.selectedRoleIds, role.id]
  }
}

const openUserModal = () => {
  editingUser.value = null
  userForm.value = {
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    phoneNumber: '',
    password: '',
    country: 'Ghana',
    selectedRoleIds: []
  }
  isUserModalOpen.value = true
}

const editUser = (user: AdminUser) => {
  editingUser.value = user
  userForm.value = {
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.email.split('@')[0], // Fallback if username not in model
    email: user.email,
    phoneNumber: user.phoneNumber ?? '',
    password: '',
    country: 'Ghana',
    // Roles may arrive as ids, names, or { id, name } objects — match on either.
    selectedRoleIds: roleList.value
      .filter(r => (user.roles ?? []).some((ur: any) => {
        if (ur && typeof ur === 'object') return ur.id === r.id || ur.name === r.name
        return ur === r.id || ur === r.name
      }))
      .map(r => r.id)
  }
  isUserModalOpen.value = true
}

const closeUserModal = () => {
  isUserModalOpen.value = false
}

const saveUser = async () => {
  if (!userForm.value.username?.trim()) {
    userForm.value.username = generateUsername(userForm.value.firstName, userForm.value.lastName)
  }

  if (!userForm.value.firstName || !userForm.value.lastName || !userForm.value.email || (!editingUser.value && !userForm.value.password)) {
    $toast.error('Please fill in all required fields');
    return;
  }

  isSaving.value = true

  // Only send ids that still exist in the current role list, so a role deleted in
  // another tab cannot end up in the payload.
  const selectedRoleIds = roleList.value
    .filter(r => userForm.value.selectedRoleIds.includes(r.id))
    .map(r => r.id)

  const payload = {
    firstName: userForm.value.firstName,
    lastName: userForm.value.lastName,
    username: userForm.value.username,
    email: userForm.value.email,
    password: userForm.value.password,
    phoneNumber: userForm.value.phoneNumber,
    country: userForm.value.country,
    roles: selectedRoleIds // API expects a string list of role ids
  }

  try {
    let isSuccessful = false

    if (editingUser.value) {
      isSuccessful = await updatePartnerAdminUser(payload, editingUser.value.id)
    } else {
      isSuccessful = await createPartnerAdminUser(payload)
    }

    if (isSuccessful) {
      $toast.success(`User ${editingUser.value ? 'updated' : 'invited'} successfully!`)
      await getPaginatedUsers()
      closeUserModal()
    } else {
      $toast.error(`Failed to ${editingUser.value ? 'update' : 'invite'} user`)
    }
  } catch (error) {
    $toast.error('An error occurred while saving user')
  } finally {
    isSaving.value = false
  }
}

// Role Modal State
const isRoleModalOpen = ref(false)
const editingRole = ref<Role | null>(null)
const roleForm = ref({
  name: '',
  description: '',
  permissions: [] as string[]
})

const permissionSearchQuery = ref('');

const filteredPermissionGroups = computed(() => {
  if (!permissionSearchQuery.value) return permissionList.value;
  const lowerQuery = permissionSearchQuery.value.toLowerCase();

  return permissionList.value.map(group => {
    const matchingSubs = group.subPermissions.filter(sub =>
      sub.friendlyName.toLowerCase().includes(lowerQuery) ||
      sub.systemName.toLowerCase().includes(lowerQuery)
    );

    if (group.friendlyName.toLowerCase().includes(lowerQuery) || group.systemName.toLowerCase().includes(lowerQuery)) {
        return group;
    }

    if (matchingSubs.length > 0) {
      return { ...group, subPermissions: matchingSubs };
    }
    return null;
  }).filter(Boolean) as Permission[];
});

const getActiveCount = (group: Permission) => {
  return group.subPermissions.filter(sub => roleForm.value.permissions.includes(sub.systemName)).length;
};

const isGroupFullySelected = (group: Permission) => {
  return group.subPermissions.length > 0 && getActiveCount(group) === group.subPermissions.length;
};

const toggleGroup = (group: Permission) => {
  if (isGroupFullySelected(group)) {
    // Deselect all
    const subNames = group.subPermissions.map(sub => sub.systemName);
    roleForm.value.permissions = roleForm.value.permissions.filter(p => !subNames.includes(p) && p !== group.systemName);
  } else {
    // Select all missing
    const subNames = group.subPermissions.map(sub => sub.systemName);
    const newPerms = new Set(roleForm.value.permissions);

    // Add parent first
    newPerms.add(group.systemName);
    subNames.forEach(name => newPerms.add(name));

    roleForm.value.permissions = Array.from(newPerms);
  }
};

const areAllPermissionsSelected = computed(() => {
  const allSubs = permissionList.value.flatMap(g => g.subPermissions);
  if (allSubs.length === 0) return false;
  return allSubs.every(sub => roleForm.value.permissions.includes(sub.systemName));
});

const toggleAllPermissions = () => {
  if (areAllPermissionsSelected.value) {
    roleForm.value.permissions = [];
  } else {
    const newPerms = new Set<string>();
    permissionList.value.forEach(g => {
      newPerms.add(g.systemName);
      g.subPermissions.forEach(sub => newPerms.add(sub.systemName));
    });
    roleForm.value.permissions = Array.from(newPerms);
  }
};

const toggleSubPermission = (groupSystemName: string, subSystemName: string) => {
  const isSelected = roleForm.value.permissions.includes(subSystemName);
  if (isSelected) {
    // Deselect
    roleForm.value.permissions = roleForm.value.permissions.filter(p => p !== subSystemName);

    // Check if we should also remove the parent
    const group = permissionList.value.find(g => g.systemName === groupSystemName);
    if (group) {
      const remainingChildren = group.subPermissions.filter(sub => roleForm.value.permissions.includes(sub.systemName));
      if (remainingChildren.length === 0) {
        roleForm.value.permissions = roleForm.value.permissions.filter(p => p !== groupSystemName);
      }
    }
  } else {
    // Select
    const updatedPerms = [...roleForm.value.permissions];
    if (!updatedPerms.includes(groupSystemName)) {
      updatedPerms.push(groupSystemName); // Push parent first
    }
    updatedPerms.push(subSystemName); // Then push child
    roleForm.value.permissions = updatedPerms;
  }
};

const openRoleModal = () => {
  editingRole.value = null
  roleForm.value = {
    name: '',
    description: '',
    permissions: []
  }
  permissionSearchQuery.value = ''
  isRoleModalOpen.value = true
}

const editRole = (role: Role) => {
  editingRole.value = role
  roleForm.value = {
    name: role.name,
    description: role.description ?? '',
    permissions: [...(role.permissions ?? [])] // systemNames already stored as strings
  }
  permissionSearchQuery.value = ''
  isRoleModalOpen.value = true
}

const closeRoleModal = () => {
  if (isSaving.value) return
  isRoleModalOpen.value = false
}

/** Builds the API-ready payload: permissions as a string list of systemNames */
const buildRolePayload = () => ({
  name: roleForm.value.name,
  description: roleForm.value.description,
  permissions: [...roleForm.value.permissions] as string[]
})

const saveRole = async () => {
  const payload: any = buildRolePayload()

  if (editingRole.value) {
    payload.id = editingRole.value.id
  }

  isSaving.value = true

  try {
    let isSuccessful = false

    if (editingRole.value) {
      isSuccessful = await updatePartnerRole(payload, editingRole.value.id);
    } else {
      isSuccessful = await createPartnerRole(payload);
    }

    if (isSuccessful) {
      $toast.success(`Role ${editingRole.value ? 'updated' : 'created'} successfully!`)
      await getPaginatedRoles()
      closeRoleModal()
    } else {
      $toast.error(`Failed to ${editingRole.value ? 'update' : 'create'} role`)
    }
  } catch (error) {
    $toast.error('An error occurred while saving role')
  } finally {
    isSaving.value = false
    isRoleModalOpen.value = false
  }
}

const deleteRole = async (id: string) => {

   try {

    let isSuccessful = await deletePartnerRole(id);
    if (isSuccessful) {
      $toast.success('Role deleted successfully!');
       await getPaginatedRoles();
    } else {
      $toast.error('Failed to delete role');
    }

  } catch (error) {
    $toast.error('An error occurred while deleting role');
  }

}

const applyFiltersFromQuery = () => {
  const q = route.query;

  Object.assign(roleFilters, {
    pageNo: q.rolePageNo ? parseInt(q.rolePageNo as string) : 1,
    query: (q.roleQuery as string) || ''
  });

  Object.assign(userFilters, {
    pageNo: q.userPageNo ? parseInt(q.userPageNo as string) : 1,
    query: (q.userQuery as string) || ''
  });
};

 onMounted(async () => {
  applyFiltersFromQuery();

   await Promise.all([
    getPermissions(),
    getPaginatedRoles(),
    getPaginatedUsers()
  ]);
 });

</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 20px;
}
</style>
