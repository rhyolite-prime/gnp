<template>
  <div class="p-6 max-w-8xl mx-auto">
    <!-- Header -->
    <div class="mb-8 flex items-center justify-between print:hidden">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Platform Reports</h1>
        <p class="text-gray-500 mt-1 text-sm">Generate and download detailed reports for the News Plus platform.</p>
      </div>
      <button
        v-if="selectedGroup"
        @click="selectedGroup = null; selectedReport = null"
        class="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
      >
        <ArrowLeft class="w-4 h-4 mr-2" />
        Back to Report Groups
      </button>
    </div>

    <!-- Main Groupings Grid -->
    <div v-if="!selectedGroup" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 print:hidden">
      <div
        v-for="group in reportGroups"
        :key="group.id"
        @click="selectGroup(group)"
        class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 cursor-pointer hover:shadow-md hover:border-primary-300 transition-all duration-200 group relative overflow-hidden"
      >
        <div class="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity duration-300">
          <component :is="group.icon" class="w-24 h-24" />
        </div>
        <div class="w-12 h-12 rounded-lg bg-primary-50 flex items-center justify-center mb-4 text-primary-600 group-hover:scale-110 transition-transform duration-200">
          <component :is="group.icon" class="w-6 h-6" />
        </div>
        <h3 class="text-lg font-semibold text-gray-900 mb-2">{{ group.title }}</h3>
        <p class="text-gray-500 text-sm mb-4">{{ group.description }}</p>
        <div class="text-sm font-medium text-primary-600 flex items-center">
          View Reports
          <ArrowRight class="w-4 h-4 ml-1 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-200" />
        </div>
      </div>
    </div>

    <!-- Detailed Report View -->
    <div v-else class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-visible print:shadow-none print:border-none print:bg-transparent">
      <div class="p-6 border-b border-gray-200 bg-gray-50/50 print:hidden">
        <div class="flex items-center gap-3 mb-2">
          <div class="p-2 bg-primary-100 text-primary-700 rounded-lg">
            <component :is="selectedGroup.icon" class="w-5 h-5" />
          </div>
          <h2 class="text-xl font-semibold text-gray-900">{{ selectedGroup.title }}</h2>
        </div>
        <p class="text-gray-500 text-sm">{{ selectedGroup.description }}</p>
      </div>

      <div class="p-6 print:p-0">
        <div class="grid grid-cols-1 lg:grid-cols-3 lg:items-start gap-8">

          <!-- Configuration Sidebar -->
          <div class="lg:col-span-1 space-y-6 print:hidden lg:sticky lg:top-4 lg:self-start lg:z-20 lg:rounded-xl lg:border lg:border-gray-200 lg:bg-white lg:p-5 lg:shadow-sm">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Select Report Type</label>
              <select
                v-model="selectedReport"
                class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2.5 border bg-white"
              >
                <option :value="null" disabled>Choose a report...</option>
                <option v-for="report in selectedGroup.reports" :key="report.id" :value="report">
                  {{ report.name }}
                </option>
              </select>
            </div>

            <!-- Dynamic Parameters -->
            <div v-if="selectedReport" class="space-y-4 pt-4 border-t border-gray-200">
              <h3 class="text-sm font-semibold text-gray-900 uppercase tracking-wider">Report Parameters</h3>

              <!-- Partner Dropdown -->
              <div v-if="selectedReport.parameters.includes('partner')">
                <label class="block text-sm font-medium text-gray-700 mb-1">Select Partner</label>
                <select v-model="params.partnerId" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border bg-white">
                  <option v-if="['subscriber_account_status', 'partner_api_usage'].includes(selectedReport.id)" value="all">All Partners</option>
                  <option v-else value="" disabled>Choose a partner...</option>
                  <option v-for="partner in partnerList" :key="partner.id" :value="partner.id">
                    {{ partner.name }}
                  </option>
                </select>
              </div>

              <!-- Date Range -->
              <div v-if="selectedReport.parameters.includes('dateRange')" class="space-y-3">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <div class="relative">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar class="h-4 w-4 text-gray-400" />
                    </div>
                    <input type="date" v-model="params.startDate" class="block w-full pl-10 rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border" />
                  </div>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <div class="relative">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar class="h-4 w-4 text-gray-400" />
                    </div>
                    <input type="date" v-model="params.endDate" class="block w-full pl-10 rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border" />
                  </div>
                </div>
              </div>

              <!-- Optional newspaper edition filter for edition performance -->
              <div v-if="selectedReport.parameters.includes('newspapers')">
                <label class="block text-sm font-medium text-gray-700 mb-1">Newspapers / Editions <span class="font-normal text-gray-400">(optional)</span></label>
                <VueMultiselect
                  v-model="selectedNewspapers"
                  :options="newspaperList"
                  :multiple="true"
                  :close-on-select="false"
                  :clear-on-select="false"
                  :preserve-search="true"
                  :loading="isLoadingNewspapers"
                  :disabled="isLoadingNewspapers"
                  :custom-label="newspaperOptionLabel"
                  track-by="id"
                  placeholder="All newspapers and editions"
                  select-label="Select"
                  deselect-label="Remove"
                  class="multiselect-custom"
                />
                <p v-if="isLoadingNewspapers" class="mt-1 text-xs text-gray-500">Loading newspapers…</p>
                <p v-else-if="!newspaperList.length" class="mt-1 text-xs text-amber-700">No newspapers or editions are available.</p>
                <p v-else-if="newspaperOptionTotalCount > newspaperList.length" class="mt-1 text-xs text-gray-500">
                  Showing the first {{ newspaperList.length }} of {{ newspaperOptionTotalCount }} options. Leave empty to include all newspapers and editions.
                </p>
                <p v-else class="mt-1 text-xs text-gray-500">Leave empty to include all newspapers and editions.</p>
              </div>

              <!-- Status Dropdown -->
              <div v-if="selectedReport.parameters.includes('status')">
                <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select v-model="params.status" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border bg-white">
                  <option value="all">All Statuses</option>
                  <option value="active">Active / Completed</option>
                  <option value="inactive">Inactive / Failed</option>
                  <option value="pending">Pending</option>
                </select>
              </div>

              <!-- Subscriber, plan-distribution, and retention reports use live plan IDs from the listings API. -->
              <div v-if="['subscriber_account_status', 'plan_distribution', 'subscriber_retention_cohorts'].includes(selectedReport.id)">
                <label class="block text-sm font-medium text-gray-700 mb-1">Subscription Plan</label>
                <select v-model="params.planId" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border bg-white" :disabled="isLoadingPlans">
                  <option value="all">All Plans</option>
                  <option v-for="plan in subscriptionPlans" :key="plan.id" :value="plan.id">
                    {{ plan.name }}
                  </option>
                </select>
                <p v-if="isLoadingPlans" class="mt-1 text-xs text-gray-500">Loading subscription plans…</p>
                <p v-else-if="!subscriptionPlans.length" class="mt-1 text-xs text-amber-700">No subscription plans are available.</p>
              </div>
              <!-- Other legacy report filters continue to use their report-specific plan codes. -->
              <div v-else-if="selectedReport.parameters.includes('plan')">
                <label class="block text-sm font-medium text-gray-700 mb-1">Subscription Plan</label>
                <select v-model="params.plan" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border bg-white">
                  <option value="all">All Plans</option>
                  <option value="standard">Standard</option>
                  <option value="premium">Premium</option>
                  <option value="corporate">Corporate</option>
                </select>
              </div>

              <!-- Channel Dropdown -->
              <div v-if="selectedReport.parameters.includes('channel')">
                <label class="block text-sm font-medium text-gray-700 mb-1">Marketing Channel</label>
                <select v-model="params.channel" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border bg-white">
                  <option value="all">All Channels</option>
                  <option value="email">Email</option>
                  <option value="sms">SMS</option>
                  <option value="push">Push Notification</option>
                </select>
              </div>

            </div>

            <div v-else class="text-sm text-gray-500 italic p-4 bg-gray-50 rounded-lg border border-gray-100">
              Please select a report type to view available parameters.
            </div>

            <!-- Subscriber Account Status report options -->
            <div v-if="selectedReport?.id === 'subscriber_account_status'" class="space-y-3 pt-4 border-t border-gray-200">
              <h3 class="text-sm font-semibold text-gray-900 uppercase tracking-wider">Report Options</h3>
              <label class="flex items-start gap-3 cursor-pointer">
                <input
                  v-model="addReportBreakdown"
                  type="checkbox"
                  :disabled="isGeneratingReport"
                  class="mt-0.5 h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span>
                  <span class="block text-sm font-medium text-gray-700">Include report breakdown</span>
                  <span class="block text-xs text-gray-500">Include the paginated subscriber table with the report.</span>
                </span>
              </label>
            </div>

            <!-- Partner Invoice Report Options -->
            <div v-if="selectedReport?.id === 'partner_invoices'" class="space-y-3 pt-4 border-t border-gray-200">
              <h3 class="text-sm font-semibold text-gray-900 uppercase tracking-wider">Report Options</h3>
              <label class="flex items-start gap-3 cursor-pointer">
                <input
                  v-model="includeCharts"
                  type="checkbox"
                  class="mt-0.5 h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span>
                  <span class="block text-sm font-medium text-gray-700">Include charts</span>
                  <span class="block text-xs text-gray-500">Show the billing comparison and receivables charts in the report and print view.</span>
                </span>
              </label>
            </div>

            <!-- Actions -->
            <div class="mt-6 flex flex-col gap-3" v-if="selectedReport">
              <button
                @click="generateReport"
                :disabled="isGeneratingReport || isLoadingReportTable || (selectedReport.id === 'partner_invoices' && !isValidInvoice)"
                class="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg v-if="isGeneratingReport" class="-ml-1 mr-2 h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <Activity v-else class="w-4 h-4 mr-2" />
                {{ isGeneratingReport ? 'Generating…' : 'Run Report' }}
              </button>

              <button
                v-if="selectedReport.id === 'partner_invoices'"
                @click="handleSavePDF"
                :disabled="!invoiceGenerated"
                class="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <DocumentArrowDownIcon class="w-4 h-4 mr-2 text-gray-500" />
                Save as PDF
              </button>

              <button
                v-else-if="selectedReport.id !== 'subscriber_account_status' || addReportBreakdown"
                @click="downloadReport"
                class="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
              >
                <Download class="w-4 h-4 mr-2" />
                Export CSV
              </button>
            </div>
          </div>

          <!-- Preview & Actions -->
          <div class="lg:col-span-2 flex flex-col h-full min-h-[400px]">

            <!-- Partner Invoice View -->
            <div v-if="selectedReport?.id === 'partner_invoices' && invoiceGenerated && invoiceData" class="bg-white rounded-xl border border-gray-200 overflow-hidden print:border-none shadow-sm">
              <!-- Report Viewer Header (Hidden on Print) -->
              <div class="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between print:hidden">
                <div class="flex items-center space-x-2">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Report Generated
                  </span>
                  <span class="text-sm text-gray-500">{{ activeReportTitle }} · Invoice #{{ invoiceData.invoiceNo }}</span>
                </div>

                <div class="flex space-x-3">
                  <button @click="handlePrint" class="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors">
                    <PrinterIcon class="h-4 w-4 mr-2 text-gray-500" />
                    Print Viewer
                  </button>
                  <button @click="handleEmail" class="inline-flex items-center px-4 py-1.5 border border-transparent text-sm font-medium rounded-lg text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors">
                    <EnvelopeIcon v-if="!isSendingInvoice" class="h-4 w-4 mr-2" />
                    <svg v-else class="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {{ isSendingInvoice ? 'Sending...' : 'Email Partner' }}
                  </button>
                </div>
              </div>

              <!-- Printable Invoice Content (same component as the print copy below) -->
              <div class="p-8 sm:p-12 overflow-x-auto">
                <PartnerInvoiceSheet
                  :invoice="invoiceData"
                  mode="preview"
                  :include-charts="includeCharts"
                  :fallback-address="selectedPartnerDetails?.address || ''"
                />
              </div>

              <!-- Print copy: teleported to <body>, shown only when printing / saving as PDF -->
              <ClientOnly>
                <Teleport to="body">
                  <div class="invoice-print-host">
                    <PartnerInvoiceSheet
                      :invoice="invoiceData"
                      mode="print"
                      :include-charts="includeCharts"
                      :fallback-address="selectedPartnerDetails?.address || ''"
                    />
                  </div>
                </Teleport>
              </ClientOnly>
            </div>

            <!-- Standard Generated Report View (All Reports with Apache ECharts + Summary Metrics + Data Table) -->
            <div v-else-if="selectedReport && reportGenerated && activeReportData" class="bg-white rounded-xl border border-gray-200 overflow-hidden print:border-none shadow-sm flex flex-col h-full">
              <div class="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between print:hidden">
                <div class="flex items-center space-x-2">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Report Generated
                  </span>
                  <span class="text-sm text-gray-500">{{ activeReportTitle }}</span>
                </div>
                <div class="flex space-x-3">
                  <button @click="handlePrint" class="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-colors">
                    <PrinterIcon class="h-4 w-4 mr-2 text-gray-500" />
                    Print
                  </button>
                </div>
              </div>

              <div class="p-6 flex-1 overflow-auto space-y-8">
                <h2 class="hidden text-xl font-semibold text-gray-900 print:block">{{ activeReportTitle }}</h2>

                <!-- Partner Enrollment Quotas (preserved when present, e.g. Newspaper Engagement) -->
                <div v-if="activeReportData.partners?.length">
                  <h3 class="text-lg font-semibold text-gray-900 mb-4">Partner Enrollment Quotas</h3>
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div v-for="partner in activeReportData.partners" :key="partner.name" class="p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div class="text-sm font-medium text-gray-500 mb-1 truncate" :title="partner.name">{{ partner.name }}</div>
                      <div class="text-2xl font-bold text-gray-900 mb-2">
                        {{ partner.enrolled }} <span class="text-sm font-normal text-gray-500">/ {{ partner.quota }}</span>
                      </div>
                      <div class="w-full bg-gray-200 rounded-full h-2">
                        <div class="bg-primary-600 h-2 rounded-full" :style="{ width: Math.min((partner.enrolled / partner.quota) * 100, 100) + '%' }"></div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Summary Metrics Grid -->
                <div v-if="activeReportData.summary?.length" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div v-for="metric in activeReportData.summary" :key="metric.key" class="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div class="text-sm font-medium text-gray-500 mb-1 truncate" :title="metric.label">{{ metric.label }}</div>
                    <div class="text-2xl font-bold text-gray-900">{{ formatSummaryValue(metric) }}</div>
                    <div v-if="metric.changePct !== undefined" class="mt-1 text-xs font-medium" :class="metric.changePct >= 0 ? 'text-green-600' : 'text-red-600'">
                      {{ metric.changePct > 0 ? '+' : '' }}{{ metric.changePct }}% vs prior period
                    </div>
                  </div>
                </div>

                <!-- Apache ECharts Graphs -->
                <div v-if="activeReportData.charts?.length" class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div
                    v-for="chart in activeReportData.charts"
                    :key="chart.id"
                    :class="chart.span === 'full' || activeReportData.charts.length === 1 ? 'lg:col-span-2' : 'lg:col-span-1'"
                  >
                    <h3 class="text-base font-medium text-gray-900 mb-4">{{ chart.title }}</h3>
                    <EChartCanvas :option="buildEChartOptionFromPlainData(chart)" :height="265" />
                  </div>
                </div>

                <!-- Report Data Table -->
                <div v-if="activeReportData.columns?.length && (selectedReport.id !== 'subscriber_account_status' || addReportBreakdown)">
                  <h3 class="text-base font-medium text-gray-900 mb-4">Report Breakdown</h3>
                  <div class="overflow-x-auto rounded-lg border border-gray-200">
                    <table class="min-w-full divide-y divide-gray-200">
                      <thead class="bg-gray-50">
                        <tr>
                          <th
                            v-for="col in activeReportData.columns"
                            :key="col.key"
                            scope="col"
                            class="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap"
                            :class="col.align === 'right' ? 'text-right' : 'text-left'"
                          >
                            {{ getReportColumnLabel(col) }}
                          </th>
                        </tr>
                      </thead>
                      <tbody class="bg-white divide-y divide-gray-200">
                        <tr v-for="(row, rIdx) in activeReportData.rows" :key="rIdx" class="hover:bg-gray-50 transition-colors">
                          <td
                            v-for="col in activeReportData.columns"
                            :key="col.key"
                            class="px-4 py-3.5 whitespace-nowrap text-sm"
                            :class="col.align === 'right' ? 'text-right' : 'text-left'"
                          >
                            <span
                              v-if="col.format === 'badge'"
                              class="px-2.5 py-0.5 inline-flex text-xs leading-5 font-medium rounded-full"
                              :class="statusBadgeClass(row[col.key])"
                            >
                              {{ row[col.key] }}
                            </span>
                            <span v-else class="text-gray-700" :class="{ 'font-medium text-gray-900': col.format === 'currency' }">
                              {{ formatTableCell(row[col.key], col.format) }}
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div v-if="activeReportData.pagination" class="flex flex-col gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <p class="text-sm text-gray-600">
                      Showing {{ activeReportData.pagination.totalCount ? ((activeReportData.pagination.pageNo - 1) * activeReportData.pagination.pageSize) + 1 : 0 }}–{{ Math.min(activeReportData.pagination.pageNo * activeReportData.pagination.pageSize, activeReportData.pagination.totalCount) }} of {{ activeReportData.pagination.totalCount }} records
                    </p>
                    <div class="flex flex-wrap items-center gap-2">
                      <span v-if="isLoadingReportTable" class="inline-flex items-center gap-1.5 text-sm text-primary-700" role="status" aria-live="polite">
                        <svg class="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Loading page…
                      </span>
                      <label for="report-page-size" class="text-sm text-gray-600">Rows per page</label>
                      <select id="report-page-size" :value="activeReportData.pagination.pageSize" @change="changeReportPageSize" :disabled="isLoadingReportTable" class="rounded-md border-gray-300 py-1.5 pl-2 pr-7 text-sm focus:border-primary-500 focus:ring-primary-500 disabled:cursor-not-allowed disabled:opacity-50">
                        <option :value="5">5</option>
                        <option :value="10">10</option>
                        <option :value="25">25</option>
                      </select>
                      <button type="button" @click="changeReportPage(activeReportData.pagination.pageNo - 1)" :disabled="isLoadingReportTable || activeReportData.pagination.pageNo <= 1" class="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40">
                        Previous
                      </button>
                      <span class="min-w-20 text-center text-sm text-gray-600">Page {{ activeReportData.pagination.pageNo }} of {{ Math.max(activeReportData.pagination.totalPages, 1) }}</span>
                      <button type="button" @click="changeReportPage(activeReportData.pagination.pageNo + 1)" :disabled="isLoadingReportTable || activeReportData.pagination.pageNo >= activeReportData.pagination.totalPages" class="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40">
                        Next
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Generic Empty / Ready State -->
            <div v-else class="flex-1 bg-gray-50 rounded-lg border border-gray-200 border-dashed flex flex-col items-center justify-center text-center p-8 print:hidden">
              <template v-if="!selectedReport">
                <FileBarChart2 class="w-16 h-16 text-gray-300 mb-4" />
                <h3 class="text-lg font-medium text-gray-900 mb-1">No Report Selected</h3>
                <p class="text-gray-500 max-w-sm text-sm">Select a report type from the sidebar to configure its parameters and generate the data.</p>
              </template>
              <template v-else>
                <div class="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mb-4 text-primary-600">
                  <component :is="selectedGroup.icon" class="w-8 h-8" />
                </div>
                <h3 class="text-lg font-medium text-gray-900 mb-2">{{ selectedReport.name }} Ready</h3>
                <p class="text-gray-500 max-w-md text-sm mb-6">
                  {{ selectedReport.description }}<br />
                  Click "Run Report" to process the data based on your selected parameters.
                </p>
              </template>
            </div>
          </div>

        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import {
  ArrowLeft,
  ArrowRight,
  Activity,
  Download,
  Calendar,
  FileBarChart2,
  DollarSign,
  Users,
  BookOpen,
  Briefcase,
  Megaphone,
  ShieldCheck,
  Library,
  Gamepad2,
} from 'lucide-vue-next';
import {
  PrinterIcon,
  DocumentArrowDownIcon,
  EnvelopeIcon,
} from '@heroicons/vue/24/outline';
import VueMultiselect from 'vue-multiselect';
import 'vue-multiselect/dist/vue-multiselect.css';
import EChartCanvas from '~/components/reports/EChartCanvas.vue';
import { MOCK_REPORT_GROUPS, MOCK_PARTNERS_LIST } from '~/mocks/reports/index.js';
import { buildEChartOptionFromPlainData } from '~/utils/reportChartOption.js';
import type { PartnerInvoiceReport } from '~/models/reports';
import type { SubscriptionPlan } from '~/models';
import { getSubscriptionPlans } from '~/services/subscriptionPlans';
import PartnerInvoiceSheet from '~/components/reports/PartnerInvoiceSheet.vue';

const { $toast } = useNuxtApp();

definePageMeta({
  layout: 'admin',
  middleware: ['admin-auth'],
});

interface ReportParameter {
  id: string;
  name: string;
  description: string;
  parameters: string[];
}

interface ReportGroup {
  id: string;
  title: string;
  description: string;
  icon: any;
  reports: ReportParameter[];
}

const groupIconMap: Record<string, any> = {
  financial: DollarSign,
  users: Users,
  content: BookOpen,
  partners: Briefcase,
  marketing: Megaphone,
  archives: Library,
  games: Gamepad2,
  admin: ShieldCheck,
};

const reportGroups: ReportGroup[] = MOCK_REPORT_GROUPS.map((g: any) => ({
  ...g,
  icon: groupIconMap[g.id] || FileBarChart2,
}));

const params = reactive({
  startDate: '2026-09-23',
  endDate: '2026-10-22',
  status: 'all',
  plan: 'all',
  planId: 'all',
  channel: 'all',
  partnerId: 'p-mtn-001',
  newspaperIds: [] as string[],
});

const selectedGroup = ref<ReportGroup | null>(null);
const selectedReport = ref<ReportParameter | null>(null);
const invoiceGenerated = ref(false);
const generatedInvoiceId = ref('');
const invoiceData = ref<PartnerInvoiceReport | null>(null);
const includeCharts = ref(true);
const reportGenerated = ref(false);
const activeReportTitle = ref('');
const isGeneratingReport = ref(false);
const isLoadingReportTable = ref(false);
const addReportBreakdown = ref(true);
const activeAccountStatusRequest = ref<any>(null);
const activeReportData = ref<any>(null);
const isSendingInvoice = ref(false);
const subscriptionPlans = ref<SubscriptionPlan[]>([]);
const isLoadingPlans = ref(false);
const newspaperList = ref<any[]>([]);
const newspaperOptionTotalCount = ref(0);
const newspaperOptionsLoaded = ref(false);
const isLoadingNewspapers = ref(false);
const accountStatusPageNo = ref(1);
const accountStatusPageSize = ref(5);

const partnerList = ref<any[]>([...MOCK_PARTNERS_LIST]);

const newspaperOptionLabel = (newspaper: any) => [
  newspaper.publicationName || newspaper.title || 'Newspaper',
  newspaper.publicationDate,
  newspaper.editionNumber ? `Edition ${newspaper.editionNumber}` : '',
].filter(Boolean).join(' · ');

const selectedNewspapers = computed({
  get: () => newspaperList.value.filter((newspaper) => params.newspaperIds.includes(newspaper.id)),
  set: (selection: any[]) => {
    params.newspaperIds = selection.map((newspaper) => newspaper.id);
  },
});

const getAllPartners = async () => {
  try {
    const result = await getCommercialPartners({ pageNo: 1, pageSize: 100 });
    if (result?.data?.length) {
      partnerList.value = result.data;
    }
  } catch {
    console.log('error retrieving partners');
  }
};

const getAllSubscriptionPlans = async () => {
  isLoadingPlans.value = true;
  try {
    const result = await getSubscriptionPlans({ query: '', pageNo: 1, pageSize: 100 });
    subscriptionPlans.value = Array.isArray(result?.data) ? result.data : [];
  } catch (error) {
    console.error('Unable to load subscription plans for reports:', error);
    subscriptionPlans.value = [];
  } finally {
    isLoadingPlans.value = false;
  }
};

const getAllNewspapers = async () => {
  if (newspaperOptionsLoaded.value || isLoadingNewspapers.value) return;

  isLoadingNewspapers.value = true;
  try {
    // This is an optional filter. Load it only when needed and request a generous
    // first page instead of fanning out one request per API page on every visit.
    const result = await getNewsPaperPublications({ pageNo: 1, pageSize: 1000 });
    newspaperList.value = Array.isArray(result?.data) ? result.data : [];
    newspaperOptionTotalCount.value = Number(result?.totalCount) || newspaperList.value.length;
    newspaperOptionsLoaded.value = true;
  } catch (error) {
    console.error('Unable to load newspapers for edition performance report:', error);
    newspaperList.value = [];
    newspaperOptionTotalCount.value = 0;
  } finally {
    isLoadingNewspapers.value = false;
  }
};

const selectGroup = (group: ReportGroup) => {
  selectedGroup.value = group;
  selectedReport.value = null;
  resetParams();
};

watch(selectedReport, (report) => {
  invoiceGenerated.value = false;
  reportGenerated.value = false;
  activeReportTitle.value = '';
  activeReportData.value = null;
  activeAccountStatusRequest.value = null;
  accountStatusPageNo.value = 1;
  addReportBreakdown.value = true;
  if (['subscriber_account_status', 'partner_api_usage'].includes(report?.id || '')) {
    params.partnerId = 'all';
  }
  if (report?.parameters.includes('newspapers')) {
    void getAllNewspapers();
  }
});

watch(() => [params.startDate, params.endDate, params.planId, params.partnerId], () => {
  accountStatusPageNo.value = 1;
});

const resetParams = () => {
  params.startDate = '2026-09-23';
  params.endDate = '2026-10-22';
  params.status = 'all';
  params.plan = 'all';
  params.planId = 'all';
  params.channel = 'all';
  accountStatusPageNo.value = 1;
  params.partnerId = partnerList.value[0]?.id || 'p-mtn-001';
  params.newspaperIds = [];
  addReportBreakdown.value = true;
  activeAccountStatusRequest.value = null;
  invoiceGenerated.value = false;
  reportGenerated.value = false;
  activeReportTitle.value = '';
  activeReportData.value = null;
};

const isValidInvoice = computed(() => {
  return (
    params.partnerId !== '' &&
    params.startDate !== '' &&
    params.endDate !== '' &&
    params.startDate <= params.endDate
  );
});

const selectedPartnerDetails = computed(() => {
  return partnerList.value.find((p) => p.id === params.partnerId);
});

const formatReportDate = (value: string) => {
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return value;
  return new Date(year, month - 1, day).toLocaleDateString('en-GH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const buildReportTitle = (report: ReportParameter, p: typeof params) => {
  const filters: string[] = [];
  const hasParameter = (key: string) => report.parameters.includes(key);

  if (hasParameter('dateRange') && (p.startDate || p.endDate)) {
    const start = p.startDate ? formatReportDate(p.startDate) : '—';
    const end = p.endDate ? formatReportDate(p.endDate) : '—';
    filters.push(`Date range: ${start} – ${end}`);
  }

  if (hasParameter('partner')) {
    const partner = p.partnerId === 'all'
      ? null
      : partnerList.value.find((item) => item.id === p.partnerId);
    filters.push(`Partner: ${partner?.name || (p.partnerId === 'all' ? 'All Partners' : p.partnerId)}`);
  }

  if (hasParameter('plan')) {
    const usesLivePlanListing = ['subscriber_account_status', 'plan_distribution', 'subscriber_retention_cohorts'].includes(report.id);
    const planName = usesLivePlanListing
      ? (p.planId === 'all' ? 'All Plans' : subscriptionPlans.value.find((item) => item.id === p.planId)?.name || p.planId)
      : (p.plan === 'all' ? 'All Plans' : ({ standard: 'Standard', premium: 'Premium', corporate: 'Corporate' } as Record<string, string>)[p.plan] || p.plan);
    filters.push(`Plan: ${planName}`);
  }

  if (hasParameter('status')) {
    const statusLabels: Record<string, string> = {
      all: 'All Statuses',
      active: 'Active / Completed',
      inactive: 'Inactive / Failed',
      pending: 'Pending',
    };
    filters.push(`Status: ${statusLabels[p.status] || p.status}`);
  }

  if (hasParameter('channel')) {
    const channelLabels: Record<string, string> = {
      all: 'All Channels',
      email: 'Email',
      sms: 'SMS',
      push: 'Push Notification',
    };
    filters.push(`Channel: ${channelLabels[p.channel] || p.channel}`);
  }

  if (hasParameter('newspapers')) {
    const selectedNames = newspaperList.value
      .filter((newspaper) => p.newspaperIds.includes(newspaper.id))
      .map((newspaper) => newspaper.publicationName || newspaper.title || newspaper.id);
    filters.push(`Newspapers: ${selectedNames.length ? selectedNames.join(', ') : 'All Newspapers'}`);
  }

  if (report.id === 'subscriber_account_status') {
    filters.push(`Breakdown: ${addReportBreakdown.value ? 'Included' : 'Not included'}`);
  }

  return filters.length ? `${report.name} — ${filters.join(' · ')}` : report.name;
};

const buildSubscriberAccountStatusRequest = (
  p: typeof params,
  pageNo = accountStatusPageNo.value,
  pageSize = accountStatusPageSize.value,
) => ({
  partnerId: p.partnerId !== 'all' ? p.partnerId : null,
  startDate: p.startDate,
  endDate: p.endDate,
  planId: p.planId !== 'all' ? p.planId : null,
  pageNo,
  pageSize,
  addReportBreakdown: addReportBreakdown.value,
});

const reportHandlers: Record<string, (p: typeof params) => Promise<any>> = {
  // 1. Revenue & Financial
  sales_revenue: (p) => generateSalesReport({ startDate: p.startDate, endDate: p.endDate, plan: p.plan !== 'all' ? p.plan : undefined }),
  revenue_by_publication: (p) => generateRevenueByPublicationReport({ startDate: p.startDate, endDate: p.endDate, plan: p.plan !== 'all' ? p.plan : undefined }),
  payment_transactions: (p) => generatePaymentTransactionsReport({ startDate: p.startDate, endDate: p.endDate, status: p.status !== 'all' ? p.status : undefined }),
  partner_invoices: (p) => generatePartnerInvoice({ partnerId: p.partnerId, startDate: p.startDate, endDate: p.endDate, includeCharts: includeCharts.value }),
  subscription_renewals: (p) => generateSubscriptionRenewalsReport({ startDate: p.startDate, endDate: p.endDate }),
  subscription_expiry_renewals: (p) => generateSubscriptionExpiryReport({ startDate: p.startDate, endDate: p.endDate, plan: p.plan !== 'all' ? p.plan : undefined }),
  single_copy_paywall_funnel: (p) => generateSingleCopyFunnelReport({ startDate: p.startDate, endDate: p.endDate }),

  // 2. User & Subscriber
  subscriber_demographics: (p) => generateSubscriberDemographicsReport({ status: p.status !== 'all' ? p.status : undefined, startDate: p.startDate, endDate: p.endDate }),
  plan_distribution: (p) => generatePlanDistributionReport({
    startDate: p.startDate,
    endDate: p.endDate,
    planId: p.planId !== 'all' ? p.planId : null,
  }),
  subscriber_retention_cohorts: (p) => generateSubscriberRetentionReport({ startDate: p.startDate, endDate: p.endDate, planId: p.planId !== 'all' ? p.planId : null }),

  // 3. Content & Newspaper
  newspaper_engagement: (p) => generateNewspaperEngagementReport({ startDate: p.startDate, endDate: p.endDate }),
  content_inventory: (p) => generateContentInventoryReport({ status: p.status !== 'all' ? p.status : undefined }),
  newspaper_edition_performance: (p) => generateNewspaperEditionPerformanceReport({
    startDate: p.startDate,
    endDate: p.endDate,
    newspaperIds: p.newspaperIds,
  }),
  multimedia_originals_performance: (p) => generateMultimediaOriginalsReport({ startDate: p.startDate, endDate: p.endDate }),

  // 4. Commercial Partner (B2B)
  partner_engagement: (p) => generatePartnerEngagementReport({ startDate: p.startDate, endDate: p.endDate }),
  commercial_partner_directory: () => generateCommercialPartnerDirectoryReport({
    pageNo: accountStatusPageNo.value,
    pageSize: accountStatusPageSize.value,
  }),
  partner_quota: () => generatePartnerQuotaReport(),
  partner_api_usage: (p) => generatePartnerApiUsageReport({
    partnerId: p.partnerId !== 'all' ? p.partnerId : null,
    startDate: p.startDate,
    endDate: p.endDate,
  }),

  // 5. Marketing & Campaigns
  campaign_performance: (p) => generateCampaignPerformanceReport({ startDate: p.startDate, endDate: p.endDate, channel: p.channel !== 'all' ? p.channel : undefined }),
  coupon_usage: (p) => generateCouponUsageReport({ status: p.status !== 'all' ? p.status : undefined, startDate: p.startDate, endDate: p.endDate }),
  affiliate_performance: (p) => generateAffiliatePerformanceReport({ startDate: p.startDate, endDate: p.endDate }),
  affiliate_payout_reconciliation: (p) => generateAffiliatePayoutReport({ startDate: p.startDate, endDate: p.endDate, status: p.status !== 'all' ? p.status : undefined }),
  push_notification_analytics: (p) => generatePushNotificationReport({ startDate: p.startDate, endDate: p.endDate }),

  // 6. Historical Archives & AI RAG
  archive_rag_intelligence: (p) => generateArchiveRagReport({ startDate: p.startDate, endDate: p.endDate }),
  institutional_archive_credits: (p) => generateInstitutionalArchiveCreditsReport({ startDate: p.startDate, endDate: p.endDate, status: p.status !== 'all' ? p.status : undefined }),

  // 7. Interactive Games & Puzzles
  games_engagement_retention: (p) => generateGamesEngagementReport({ startDate: p.startDate, endDate: p.endDate }),

  // 8. Admin & Security Audits
  admin_roles: () => generateAdminRolesReport(),
  api_key_audit: (p) => generateApiKeyAuditReport({ status: p.status !== 'all' ? p.status : undefined }),
  security_audit_logs: (p) => generateSecurityAuditLogsReport({ startDate: p.startDate, endDate: p.endDate, status: p.status !== 'all' ? p.status : undefined }),
  support_tickets_sla: (p) => generateSupportTicketsSlaReport({ startDate: p.startDate, endDate: p.endDate, status: p.status !== 'all' ? p.status : undefined }),
};

const generateReport = async () => {
  if (!selectedReport.value || isGeneratingReport.value || isLoadingReportTable.value) return;

  const reportId = selectedReport.value.id;
  if (
    ['subscriber_account_status', 'plan_distribution', 'newspaper_edition_performance'].includes(reportId) &&
    (!params.startDate || !params.endDate || params.startDate > params.endDate)
  ) {
    $toast?.error?.('Choose a valid start and end date for the report.');
    return;
  }
  const handler = reportHandlers[reportId] || ((p: typeof params) => runReportById(reportId, p));
  const subscriberAccountStatusRequest = reportId === 'subscriber_account_status'
    ? buildSubscriberAccountStatusRequest(params)
    : null;

  if (reportId === 'partner_invoices' && !isValidInvoice.value) {
    $toast?.error?.('Please fill out all invoice parameters correctly (Partner, Start Date, End Date).');
    return;
  }

  const requestedReportTitle = buildReportTitle(selectedReport.value, params);
  isGeneratingReport.value = true;
  try {
    const data = subscriberAccountStatusRequest
      ? await generateSubscriberAccountStatusReport(subscriberAccountStatusRequest)
      : await handler(params);
    activeReportTitle.value = requestedReportTitle;
    if (subscriberAccountStatusRequest) {
      activeAccountStatusRequest.value = subscriberAccountStatusRequest;
    }
    if (reportId === 'partner_invoices') {
      invoiceData.value = data;
      generatedInvoiceId.value = data?.invoiceNo ?? '';
      invoiceGenerated.value = true;
    } else {
      if (reportId === 'commercial_partner_directory') {
        const totalCount = Number(data?.totalCount ?? data?.pagination?.totalCount);
        const pageNo = Number(data?.pageNo ?? data?.pagination?.pageNo ?? accountStatusPageNo.value);
        const pageSize = Number(data?.pageSize ?? data?.pagination?.pageSize ?? accountStatusPageSize.value);
        accountStatusPageNo.value = pageNo;
        accountStatusPageSize.value = pageSize;
        const rows = Array.isArray(data?.rows)
          ? data.rows
          : Array.isArray(data?.data)
            ? data.data
            : [];
        activeReportData.value = {
          ...data,
          rows,
          ...(Number.isFinite(totalCount) && Number.isFinite(pageNo) && Number.isFinite(pageSize) && pageSize > 0
            ? {
                pagination: {
                  pageNo,
                  pageSize,
                  totalCount,
                  totalPages: Math.ceil(totalCount / pageSize),
                },
              }
            : {}),
        };
      } else {
        activeReportData.value = data;
      }
      reportGenerated.value = true;
    }
  } catch (error) {
    console.error('Error generating report:', error);
    $toast?.error?.('An error occurred while running report.');
  } finally {
    isGeneratingReport.value = false;
  }
};

const loadSubscriberAccountStatusTablePage = async () => {
  if (!activeAccountStatusRequest.value || !activeReportData.value || !addReportBreakdown.value) return;

  const previousPageNo = activeReportData.value.pagination?.pageNo ?? 1;
  isLoadingReportTable.value = true;
  try {
    const page = await generateSubscriberAccountStatusTableReport({
      ...activeAccountStatusRequest.value,
      pageNo: accountStatusPageNo.value,
      pageSize: accountStatusPageSize.value,
      addReportBreakdown: true,
    });
    activeReportData.value = { ...activeReportData.value, ...page };
  } catch (error) {
    console.error('Error loading subscriber account status table page:', error);
    accountStatusPageNo.value = previousPageNo;
    $toast?.error?.('Unable to load the report breakdown page.');
  } finally {
    isLoadingReportTable.value = false;
  }
};

const changeReportPage = async (pageNo: number) => {
  if (!activeReportData.value?.pagination || pageNo < 1 || pageNo > activeReportData.value.pagination.totalPages) return;
  accountStatusPageNo.value = pageNo;
  if (selectedReport.value?.id === 'subscriber_account_status') {
    await loadSubscriberAccountStatusTablePage();
    return;
  }
  await generateReport();
};

const changeReportPageSize = async (event: Event) => {
  const target = event.target as HTMLSelectElement;
  accountStatusPageSize.value = Number(target.value) || 5;
  accountStatusPageNo.value = 1;
  if (selectedReport.value?.id === 'subscriber_account_status') {
    await loadSubscriberAccountStatusTablePage();
    return;
  }
  await generateReport();
};

function formatMoney(val: number): string {
  return Number(val || 0).toLocaleString('en-GH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatSummaryValue(metric: any): string {
  const v = Number(metric.value || 0);
  if (metric.format === 'currency') return `GHS ${formatMoney(v)}`;
  if (metric.format === 'percent') return `${v.toFixed(1)}%`;
  return v.toLocaleString('en-GH');
}

function getReportColumnLabel(column: { key: string; label: string }): string {
  if (selectedReport.value?.id === 'partner_api_usage' && column.key === 'requests30d') {
    return column.label.replace(/\s*\(30d\)/i, '');
  }
  return column.label;
}

function formatTableCell(val: any, format?: string): string {
  if (val === null || val === undefined || val === '') return '—';
  if (format === 'currency') return `GHS ${formatMoney(Number(val))}`;
  if (format === 'number') return Number(val).toLocaleString('en-GH');
  if (format === 'percent') return `${Number(val).toFixed(1)}%`;
  return String(val);
}

function statusBadgeClass(value: any): string {
  const s = String(value || '').toLowerCase();
  if (['active', 'settled', 'published', 'paid'].some((w) => s.includes(w))) {
    return 'bg-green-100 text-green-800';
  }
  if (['pending', 'scheduled'].some((w) => s.includes(w))) {
    return 'bg-yellow-100 text-yellow-800';
  }
  if (['failed', 'inactive', 'expired', 'revoked'].some((w) => s.includes(w))) {
    return 'bg-red-100 text-red-800';
  }
  return 'bg-gray-100 text-gray-800';
}

const downloadReport = async () => {
  if (!selectedReport.value) return;
  if (!activeReportData.value) {
    await generateReport();
  }
  const cols = activeReportData.value?.columns || [];
  const rows = activeReportData.value?.rows || [];
  if (!cols.length) return;

  const header = cols.map((c: any) => `"${getReportColumnLabel(c)}"`).join(',');
  const lines = rows.map((r: any) =>
    cols.map((c: any) => `"${String(r[c.key] ?? '').replace(/"/g, '""')}"`).join(',')
  );
  const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${selectedReport.value.id}-${params.startDate || 'report'}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  $toast?.success?.(`Exported ${selectedReport.value.name} as CSV.`);
};

const DEFAULT_DOC_TITLE = 'Graphic News Plus';

/**
 * Opens the browser print dialog. For partner invoices the print copy is an exact
 * A4 sheet, so "Save as PDF" in the dialog produces the same layout as the preview.
 * The document title is set to the invoice number so the default PDF filename matches it.
 */
const printWithTitle = (title: string) => {
  const previousTitle = document.title;
  document.title = title;
  const restore = () => {
    document.title = previousTitle || DEFAULT_DOC_TITLE;
    window.removeEventListener('afterprint', restore);
  };
  window.addEventListener('afterprint', restore);
  window.print();
};

const handlePrint = () => {
  if (selectedReport.value?.id === 'partner_invoices' && invoiceData.value) {
    printWithTitle(invoiceData.value.invoiceNo);
    return;
  }
  printWithTitle(activeReportTitle.value || selectedReport.value?.name || DEFAULT_DOC_TITLE);
};

const handleSavePDF = () => {
  if (!invoiceData.value) return;
  printWithTitle(invoiceData.value.invoiceNo);
};

const handleEmail = async () => {
  isSendingInvoice.value = true;
  try {
    const payload = {
      partnerId: params.partnerId,
      startDate: params.startDate,
      endDate: params.endDate,
    };
    const success = await sendPartnerInvoiceAsEmail(payload);
    if (success) {
      $toast?.success?.('Invoice sent to partner via email.');
    }
  } catch {
    $toast?.error?.('Failed to send partner invoice via email.');
  } finally {
    isSendingInvoice.value = false;
  }
};

onMounted(async () => {
  await Promise.all([getAllPartners(), getAllSubscriptionPlans()]);
});
</script>

<style scoped>
/* Print-specific styles to ensure the invoice looks good when printed */
@media print {
  body {
    background-color: white !important;
  }
  .print\:hidden {
    display: none !important;
  }
  .print\:shadow-none {
    box-shadow: none !important;
  }
  .print\:border-none {
    border: none !important;
  }
  .print\:p-0 {
    padding: 0 !important;
  }
  .print\:bg-transparent {
    background-color: transparent !important;
  }
}
</style>

<style>
/* Global print pipeline for partner invoices (teleported print host lives directly under <body>). */
@page {
  size: A4;
  margin: 0;
}

/* On screen the print copy is laid out at its real A4 width but kept out of view. */
.invoice-print-host {
  position: absolute;
  top: 0;
  left: -10000px;
  visibility: hidden;
  pointer-events: none;
}

@media print {
  html,
  body {
    background: #ffffff !important;
    margin: 0 !important;
    padding: 0 !important;
  }

  /* Hide the whole app shell (admin layout, sidebar, report controls). */
  body > *:not(.invoice-print-host) {
    display: none !important;
  }

  .invoice-print-host {
    position: static;
    left: auto;
    top: auto;
    visibility: visible;
    display: block;
  }

  .invoice-print-host .avoid-break {
    break-inside: avoid;
    page-break-inside: avoid;
  }
}
</style>
