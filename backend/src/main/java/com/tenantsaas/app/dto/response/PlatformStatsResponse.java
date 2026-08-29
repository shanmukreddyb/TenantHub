package com.tenantsaas.app.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PlatformStatsResponse {

    private long totalOrganizations;
    private long totalUsers;
    private long totalEmployees;
    private long totalOrgAdmins;
    private long totalTasksPending;
    private long totalTasksInProgress;
    private long totalTasksCompleted;
    private long totalTasks;
}
