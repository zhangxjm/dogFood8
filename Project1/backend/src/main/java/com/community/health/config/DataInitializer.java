package com.community.health.config;

import com.community.health.entity.*;
import com.community.health.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private FollowUpRecordRepository followUpRecordRepository;

    @Autowired
    private MedicationRecordRepository medicationRecordRepository;

    @Autowired
    private VitalSignsRepository vitalSignsRepository;

    @Autowired
    private DoctorScheduleRepository doctorScheduleRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    private Random random = new Random();

    private List<Long> doctorIds = new ArrayList<>();
    private List<Long> patientIds = new ArrayList<>();

    @Override
    public void run(String... args) {
        if (doctorRepository.count() > 0) {
            return;
        }

        initDoctors();
        initPatients();
        initFollowUpRecords();
        initMedicationRecords();
        initVitalSigns();
        initSchedules();
        initAppointments();
    }

    private void initDoctors() {
        String[] names = {"张伟", "李芳", "王强", "刘洋", "陈静"};
        String[] departments = {"内科", "内科", "全科", "全科", "慢病管理科"};
        String[] titles = {"主任医师", "副主任医师", "主治医师", "主治医师", "副主任医师"};
        
        for (int i = 0; i < 5; i++) {
            Doctor doctor = new Doctor();
            doctor.setName(names[i]);
            doctor.setEmployeeNo("DOC" + String.format("%04d", i + 1));
            doctor.setPhone("138" + String.format("%08d", 10000000 + i));
            doctor.setGender(i % 2 == 0 ? "男" : "女");
            doctor.setAge(35 + i * 5);
            doctor.setDepartment(departments[i]);
            doctor.setTitle(titles[i]);
            doctor.setSpecialty("擅长高血压、糖尿病等慢性疾病的诊治与管理");
            doctor.setStatus("ACTIVE");
            Doctor saved = doctorRepository.save(doctor);
            doctorIds.add(saved.getId());
        }
    }

    private void initPatients() {
        String[] names = {"赵建国", "钱秀英", "孙明华", "周桂兰", "吴德昌",
                          "郑晓燕", "王大伟", "冯秀梅", "陈志强", "褚美玲"};
        String[] diseases = {"高血压", "糖尿病", "高血压合并糖尿病", "冠心病", "高血压",
                       "糖尿病", "高血压", "糖尿病", "冠心病", "高血压合并糖尿病"};
        
        for (int i = 0; i < 10; i++) {
            Patient patient = new Patient();
            patient.setName(names[i]);
            patient.setIdCard("110101" + (1950 + i * 5) + "01" + String.format("%02d", i + 1) + String.format("%04d", i + 1));
            patient.setPhone("139" + String.format("%08d", 20000000 + i));
            patient.setGender(i % 2 == 0 ? "男" : "女");
            patient.setAge(60 + i * 2);
            patient.setBirthday(LocalDate.of(1955 + i * 3, (i % 12) + 1, (i % 28) + 1));
            patient.setAddress("北京市朝阳区幸福小区" + (i + 1) + "号楼");
            patient.setDiseaseType(diseases[i]);
            patient.setMedicalHistory("患病" + (5 + i) + "年，长期服药治疗");
            patient.setAllergyHistory(i % 3 == 0 ? "青霉素过敏" : "无");
            patient.setPrimaryDoctorId(doctorIds.get(i % doctorIds.size()));
            patient.setStatus("ACTIVE");
            Patient saved = patientRepository.save(patient);
            patientIds.add(saved.getId());
        }
    }

    private void initFollowUpRecords() {
        String[] types = {"常规随访", "专项检查", "用药调整", "康复指导", "健康教育"};
        String[] ways = {"门诊", "电话", "上门", "视频"};
        
        for (int i = 0; i < patientIds.size(); i++) {
            Long pid = patientIds.get(i);
            for (int j = 0; j < 3; j++) {
                FollowUpRecord record = new FollowUpRecord();
                record.setPatientId(pid);
                record.setDoctorId(doctorIds.get((i + j) % doctorIds.size()));
                record.setFollowUpDate(LocalDate.now().minusDays(j * 30 + random.nextInt(10)));
                record.setFollowUpType(types[j % types.length]);
                record.setFollowUpWay(ways[j % ways.length]);
                record.setContent("患者病情稳定，血压血糖控制良好，继续当前治疗方案。");
                record.setSymptoms("偶有头晕，休息后缓解");
                record.setDiagnosis("原发性高血压2级");
                record.setTreatment("继续口服降压药，定期监测血压");
                record.setAdvice("低盐低脂饮食，适量运动，保持心情舒畅");
                record.setNextFollowUpDate(LocalDate.now().plusDays(30 - j * 10));
                record.setStatus("COMPLETED");
                record.setIsReminderSent(false);
                followUpRecordRepository.save(record);
            }
        }
    }

    private void initMedicationRecords() {
        String[][] medications = {
            {"硝苯地平缓释片", "20mg", "1片", "每日1次"},
            {"二甲双胍片", "0.5g", "1片", "每日2次"},
            {"阿司匹林肠溶片", "100mg", "1片", "每日1次"},
            {"阿托伐他汀钙片", "20mg", "1片", "每晚1次"},
            {"缬沙坦胶囊", "80mg", "1粒", "每日1次"}
        };
        
        for (int i = 0; i < patientIds.size(); i++) {
            Long pid = patientIds.get(i);
            int medCount = 2 + random.nextInt(3);
            for (int j = 0; j < medCount; j++) {
                MedicationRecord record = new MedicationRecord();
                record.setPatientId(pid);
                record.setDoctorId(doctorIds.get((i + j) % doctorIds.size()));
                record.setMedicationName(medications[j % medications.length][0]);
                record.setSpecification(medications[j % medications.length][1]);
                record.setDosage(medications[j % medications.length][2]);
                record.setFrequency(medications[j % medications.length][3]);
                record.setStartDate(LocalDate.now().minusDays(30 + random.nextInt(60)));
                record.setEndDate(null);
                record.setNotes("长期服用，定期复查");
                record.setStatus("ACTIVE");
                medicationRecordRepository.save(record);
            }
        }
    }

    private void initVitalSigns() {
        for (int i = 0; i < patientIds.size(); i++) {
            Long pid = patientIds.get(i);
            for (int j = 0; j < 10; j++) {
                VitalSigns vs = new VitalSigns();
                vs.setPatientId(pid);
                vs.setRecordDate(LocalDate.now().minusDays(j * 3));
                vs.setSystolicPressure(120 + random.nextInt(40));
                vs.setDiastolicPressure(70 + random.nextInt(25));
                vs.setBloodSugarFasting(5.5 + random.nextDouble() * 3);
                vs.setBloodSugarPostprandial(7.5 + random.nextDouble() * 4);
                vs.setHeartRate(70 + random.nextInt(20));
                vs.setWeight(60 + random.nextDouble() * 20);
                vs.setHeight(160.0 + random.nextDouble() * 15);
                vs.setRecordSource(j % 3 == 0 ? "医院测量" : "居家自测");
                vs.setRemarks("");
                vitalSignsRepository.save(vs);
            }
        }
    }

    private void initSchedules() {
        String[] timeSlots = {"上午", "下午"};
        LocalTime[] startTimes = {LocalTime.of(8, 0), LocalTime.of(14, 0)};
        LocalTime[] endTimes = {LocalTime.of(12, 0), LocalTime.of(17, 0)};
        
        for (int i = 0; i < doctorIds.size(); i++) {
            Long did = doctorIds.get(i);
            for (int j = 0; j < 14; j++) {
                LocalDate date = LocalDate.now().plusDays(j);
                if (date.getDayOfWeek().getValue() > 5) {
                    continue;
                }
                for (int k = 0; k < 2; k++) {
                    DoctorSchedule schedule = new DoctorSchedule();
                    schedule.setDoctorId(did);
                    schedule.setScheduleDate(date);
                    schedule.setTimeSlot(timeSlots[k]);
                    schedule.setStartTime(startTimes[k]);
                    schedule.setEndTime(endTimes[k]);
                    schedule.setMaxPatients(20);
                    schedule.setBookedPatients(random.nextInt(10));
                    schedule.setLocation("门诊" + (i + 1) + "诊室");
                    schedule.setStatus("AVAILABLE");
                    doctorScheduleRepository.save(schedule);
                }
            }
        }
    }

    private void initAppointments() {
        String[] reasons = {"定期复诊", "血压监测", "血糖调整", "用药咨询", "体检复查"};
        
        for (int i = 0; i < patientIds.size(); i++) {
            Long pid = patientIds.get(i);
            Appointment appointment = new Appointment();
            appointment.setPatientId(pid);
            appointment.setDoctorId(doctorIds.get(i % doctorIds.size()));
            appointment.setAppointmentDate(LocalDate.now().plusDays(i % 7 + 1));
            appointment.setAppointmentTime(LocalTime.of(9, (i * 5) % 60));
            appointment.setReason(reasons[i % reasons.length]);
            appointment.setStatus(i % 3 == 0 ? "COMPLETED" : "PENDING");
            appointmentRepository.save(appointment);
        }
    }
}
