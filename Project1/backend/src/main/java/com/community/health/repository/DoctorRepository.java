package com.community.health.repository;

import com.community.health.entity.Doctor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    Page<Doctor> findByNameContaining(String name, Pageable pageable);

    Doctor findByEmployeeNo(String employeeNo);

    List<Doctor> findByDepartment(String department);

    List<Doctor> findByStatus(String status);

    long countByStatus(String status);
}
