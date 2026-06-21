package com.biopharma.rdms.service;

import com.biopharma.rdms.entity.*;
import com.biopharma.rdms.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class DataInitService implements ApplicationRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitService.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TeamRepository teamRepository;

    @Autowired
    private DrugRepository drugRepository;

    @Autowired
    private ExperimentRepository experimentRepository;

    @Autowired
    private ExperimentWorkflowRepository experimentWorkflowRepository;

    @Autowired
    private ReagentRepository reagentRepository;

    @Override
    public void run(ApplicationArguments args) {
        initTeams();
        initUsers();
        initDrugs();
        initExperiments();
        initExperimentWorkflows();
        initReagents();
        logger.info("Sample data initialization completed");
    }

    private void initTeams() {
        if (teamRepository.count() > 0) {
            logger.info("Teams already exist, skipping initialization");
            return;
        }
        Team team1 = new Team();
        team1.setName("药物研发一组");
        team1.setDescription("负责小分子药物研发项目");
        teamRepository.save(team1);

        Team team2 = new Team();
        team2.setName("生物药研发组");
        team2.setDescription("负责抗体和蛋白药物研发");
        teamRepository.save(team2);

        Team team3 = new Team();
        team3.setName("临床试验组");
        team3.setDescription("负责临床试验数据管理和分析");
        teamRepository.save(team3);

        logger.info("Initialized {} teams", teamRepository.count());
    }

    private void initUsers() {
        if (userRepository.count() > 0) {
            logger.info("Users already exist, skipping initialization");
            return;
        }
        User admin = new User();
        admin.setUsername("admin");
        admin.setPassword("admin123");
        admin.setRealName("系统管理员");
        admin.setEmail("admin@biopharma.com");
        admin.setPhone("13800138000");
        admin.setRole("ADMIN");
        admin.setTeamId(1L);
        userRepository.save(admin);

        User researcher1 = new User();
        researcher1.setUsername("researcher1");
        researcher1.setPassword("123456");
        researcher1.setRealName("张三");
        researcher1.setEmail("zhangsan@biopharma.com");
        researcher1.setPhone("13800138001");
        researcher1.setRole("RESEARCHER");
        researcher1.setTeamId(1L);
        userRepository.save(researcher1);

        User researcher2 = new User();
        researcher2.setUsername("researcher2");
        researcher2.setPassword("123456");
        researcher2.setRealName("李四");
        researcher2.setEmail("lisi@biopharma.com");
        researcher2.setPhone("13800138002");
        researcher2.setRole("RESEARCHER");
        researcher2.setTeamId(2L);
        userRepository.save(researcher2);

        User clinician = new User();
        clinician.setUsername("clinician1");
        clinician.setPassword("123456");
        clinician.setRealName("王五");
        clinician.setEmail("wangwu@biopharma.com");
        clinician.setPhone("13800138003");
        clinician.setRole("CLINICIAN");
        clinician.setTeamId(3L);
        userRepository.save(clinician);

        logger.info("Initialized {} users", userRepository.count());
    }

    private void initDrugs() {
        if (drugRepository.count() > 0) {
            logger.info("Drugs already exist, skipping initialization");
            return;
        }
        Drug drug1 = new Drug();
        drug1.setName("阿司匹林肠溶片");
        drug1.setCode("DRUG-001");
        drug1.setType("小分子化学药");
        drug1.setStage("临床III期");
        drug1.setDescription("用于解热镇痛的经典药物");
        drug1.setCreatedBy(1L);
        drug1.setTeamId(1L);
        drugRepository.save(drug1);

        Drug drug2 = new Drug();
        drug2.setName("曲妥珠单抗");
        drug2.setCode("DRUG-002");
        drug2.setType("单克隆抗体");
        drug2.setStage("临床II期");
        drug2.setDescription("用于HER2阳性乳腺癌治疗的靶向药物");
        drug2.setCreatedBy(1L);
        drug2.setTeamId(2L);
        drugRepository.save(drug2);

        Drug drug3 = new Drug();
        drug3.setName("胰岛素注射液");
        drug3.setCode("DRUG-003");
        drug3.setType("重组蛋白药物");
        drug3.setStage("已上市");
        drug3.setDescription("用于糖尿病治疗的胰岛素类似物");
        drug3.setCreatedBy(1L);
        drug3.setTeamId(2L);
        drugRepository.save(drug3);

        logger.info("Initialized {} drugs", drugRepository.count());
    }

    private void initExperiments() {
        if (experimentRepository.count() > 0) {
            logger.info("Experiments already exist, skipping initialization");
            return;
        }
        Experiment exp1 = new Experiment();
        exp1.setName("阿司匹林溶出度试验");
        exp1.setCode("EXP-2024-001");
        exp1.setDrugId(1L);
        exp1.setType("体外释放试验");
        exp1.setStatus("进行中");
        exp1.setDescription("测试阿司匹林肠溶片在不同pH条件下的溶出行为");
        exp1.setStartDate(LocalDate.of(2024, 1, 15));
        exp1.setEndDate(LocalDate.of(2024, 3, 15));
        exp1.setProgress(65);
        exp1.setCreatedBy(2L);
        exp1.setTeamId(1L);
        experimentRepository.save(exp1);

        Experiment exp2 = new Experiment();
        exp2.setName("曲妥珠单抗稳定性试验");
        exp2.setCode("EXP-2024-002");
        exp2.setDrugId(2L);
        exp2.setType("加速稳定性试验");
        exp2.setStatus("已完成");
        exp2.setDescription("考察曲妥珠单抗在加速条件下的稳定性");
        exp2.setStartDate(LocalDate.of(2024, 2, 1));
        exp2.setEndDate(LocalDate.of(2024, 5, 1));
        exp2.setProgress(100);
        exp2.setCreatedBy(3L);
        exp2.setTeamId(2L);
        experimentRepository.save(exp2);

        Experiment exp3 = new Experiment();
        exp3.setName("胰岛素注射部位刺激性试验");
        exp3.setCode("EXP-2024-003");
        exp3.setDrugId(3L);
        exp3.setType("动物安全性试验");
        exp3.setStatus("待开始");
        exp3.setDescription("评价胰岛素皮下注射的局部刺激性");
        exp3.setStartDate(LocalDate.of(2024, 6, 1));
        exp3.setEndDate(LocalDate.of(2024, 8, 1));
        exp3.setProgress(0);
        exp3.setCreatedBy(3L);
        exp3.setTeamId(2L);
        experimentRepository.save(exp3);

        logger.info("Initialized {} experiments", experimentRepository.count());
    }

    private void initExperimentWorkflows() {
        if (experimentWorkflowRepository.count() > 0) {
            logger.info("Experiment workflows already exist, skipping initialization");
            return;
        }
        ExperimentWorkflow workflow1 = new ExperimentWorkflow();
        workflow1.setName("体外溶出度试验流程");
        workflow1.setDescription("标准的药物溶出度试验操作流程");
        workflow1.setSteps("[{\"index\":1,\"name\":\"样品准备\",\"description\":\"取供试品6片\"},{\"index\":2,\"name\":\"溶出试验\",\"description\":\"使用转篮法进行溶出\"},{\"index\":3,\"name\":\"取样检测\",\"description\":\"定时取样并检测浓度\"},{\"index\":4,\"name\":\"数据分析\",\"description\":\"计算累积溶出度并绘制曲线\"}]");
        workflow1.setCreatedBy(1L);
        workflow1.setTeamId(1L);
        experimentWorkflowRepository.save(workflow1);

        ExperimentWorkflow workflow2 = new ExperimentWorkflow();
        workflow2.setName("稳定性考察试验流程");
        workflow2.setDescription("药物稳定性加速与长期试验流程");
        workflow2.setSteps("[{\"index\":1,\"name\":\"放置样品\",\"description\":\"将样品放置于规定条件\"},{\"index\":2,\"name\":\"定期取样\",\"description\":\"按时间点取样\"},{\"index\":3,\"name\":\"质量检测\",\"description\":\"外观、含量、有关物质检测\"},{\"index\":4,\"name\":\"报告撰写\",\"description\":\"撰写稳定性研究报告\"}]");
        workflow2.setCreatedBy(1L);
        workflow2.setTeamId(2L);
        experimentWorkflowRepository.save(workflow2);

        logger.info("Initialized {} experiment workflows", experimentWorkflowRepository.count());
    }

    private void initReagents() {
        if (reagentRepository.count() > 0) {
            logger.info("Reagents already exist, skipping initialization");
            return;
        }
        Reagent reagent1 = new Reagent();
        reagent1.setName("盐酸");
        reagent1.setCode("REA-001");
        reagent1.setType("化学试剂");
        reagent1.setSpecification("分析纯 500mL");
        reagent1.setQuantity(10.0);
        reagent1.setUnit("瓶");
        reagent1.setSupplier("国药集团");
        reagent1.setBatchNo("202401001");
        reagent1.setExpireDate(LocalDate.of(2026, 12, 31));
        reagent1.setCreatedBy(1L);
        reagent1.setTeamId(1L);
        reagentRepository.save(reagent1);

        Reagent reagent2 = new Reagent();
        reagent2.setName("磷酸二氢钾");
        reagent2.setCode("REA-002");
        reagent2.setType("化学试剂");
        reagent2.setSpecification("分析纯 500g");
        reagent2.setQuantity(5.0);
        reagent2.setUnit("瓶");
        reagent2.setSupplier("阿拉丁试剂");
        reagent2.setBatchNo("202402015");
        reagent2.setExpireDate(LocalDate.of(2027, 6, 30));
        reagent2.setCreatedBy(1L);
        reagent2.setTeamId(1L);
        reagentRepository.save(reagent2);

        Reagent reagent3 = new Reagent();
        reagent3.setName("PBS缓冲液");
        reagent3.setCode("REA-003");
        reagent3.setType("生物试剂");
        reagent3.setSpecification("pH7.4 500mL");
        reagent3.setQuantity(20.0);
        reagent3.setUnit("瓶");
        reagent3.setSupplier("赛默飞世尔");
        reagent3.setBatchNo("RN202403100");
        reagent3.setExpireDate(LocalDate.of(2025, 3, 15));
        reagent3.setCreatedBy(1L);
        reagent3.setTeamId(2L);
        reagentRepository.save(reagent3);

        logger.info("Initialized {} reagents", reagentRepository.count());
    }
}
