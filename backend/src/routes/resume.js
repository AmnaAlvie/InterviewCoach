const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/resumes');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and DOCX files are allowed'), false);
    }
  }
});

/**
 * POST /api/resume/upload
 * Upload and parse resume file
 */
router.post('/upload', upload.single('resume'), async (req, res) => {
  try {
    console.log('📄 Resume upload request received');
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No resume file provided'
      });
    }

    console.log('📁 File details:', {
      filename: req.file.filename,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size
    });

    // Extract text based on file type
    let extractedText = '';
    const filePath = req.file.path;

    try {
      if (req.file.mimetype === 'application/pdf') {
        console.log('🔍 Parsing PDF resume...');
        const dataBuffer = fs.readFileSync(filePath);
        const pdfData = await pdfParse(dataBuffer);
        extractedText = pdfData.text;
      } else if (req.file.mimetype.includes('word') || req.file.mimetype.includes('document')) {
        console.log('🔍 Parsing DOCX resume...');
        const result = await mammoth.extractRawText({ path: filePath });
        extractedText = result.value;
      }

      console.log('✅ Text extracted successfully');
      console.log('📝 Text length:', extractedText.length);
      console.log('📝 First 200 chars:', extractedText.substring(0, 200));

      // Parse resume content
      const parsedResume = parseResumeContent(extractedText);
      
      // Clean up uploaded file
      fs.unlinkSync(filePath);

      res.json({
        success: true,
        resumeData: parsedResume,
        originalFilename: req.file.originalname,
        extractedTextLength: extractedText.length
      });

    } catch (parseError) {
      console.error('❌ Resume parsing error:', parseError);
      
      // Clean up file on error
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      
      res.status(500).json({
        success: false,
        error: 'Failed to parse resume content',
        details: parseError.message
      });
    }

  } catch (error) {
    console.error('❌ Resume upload error:', error);
    res.status(500).json({
      success: false,
      error: 'Resume upload failed',
      details: error.message
    });
  }
});

/**
 * Parse resume content to extract key information
 */
function parseResumeContent(text) {
  const resumeData = {
    skills: [],
    experience: [],
    projects: [],
    education: [],
    jobTitles: [],
    companies: [],
    summary: ''
  };

  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  // Extract skills (look for common skill keywords)
  const skillKeywords = [
    'JavaScript', 'Python', 'Java', 'C++', 'C#', 'React', 'Angular', 'Vue',
    'Node.js', 'Express', 'Django', 'Flask', 'Spring', 'Laravel', 'Ruby',
    'PHP', 'Swift', 'Kotlin', 'Dart', 'Flutter', 'React Native', 'iOS',
    'Android', 'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'AWS', 'Azure',
    'GCP', 'Docker', 'Kubernetes', 'Git', 'Jenkins', 'CI/CD', 'Agile',
    'Scrum', 'Machine Learning', 'AI', 'Data Science', 'TensorFlow',
    'PyTorch', 'SQL', 'NoSQL', 'REST', 'GraphQL', 'Microservices',
    'TypeScript', 'HTML', 'CSS', 'SASS', 'Bootstrap', 'Tailwind'
  ];

  skillKeywords.forEach(skill => {
    if (text.toLowerCase().includes(skill.toLowerCase())) {
      resumeData.skills.push(skill);
    }
  });

  // Extract experience (look for company names and job titles)
  const experiencePatterns = [
    /(?:software engineer|developer|programmer|analyst|manager|director|lead|senior|junior)/gi,
    /(?:intern|internship|co-op|fellowship)/gi,
    /(?:frontend|backend|fullstack|full stack|devops|qa|quality assurance)/gi
  ];

  const jobTitlePatterns = [
    /(?:^|\n)\s*([A-Z][a-zA-Z\s&]+(?:Engineer|Developer|Manager|Director|Analyst|Lead|Specialist|Consultant))/g,
    /(?:^|\n)\s*(Senior|Junior|Lead|Principal)\s+([A-Z][a-zA-Z\s]+)/g
  ];

  jobTitlePatterns.forEach(pattern => {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const title = match[1] || `${match[1]} ${match[2]}`;
      if (title && title.length > 3 && title.length < 50) {
        resumeData.jobTitles.push(title.trim());
      }
    }
  });

  // Extract company names (look for common patterns)
  const companyPatterns = [
    /(?:at|@)\s+([A-Z][a-zA-Z\s&.]+(?:Inc|LLC|Corp|Corporation|Ltd|Limited|Company|Co\.))/g,
    /(?:worked at|employed at|position at)\s+([A-Z][a-zA-Z\s&.]+)/gi
  ];

  companyPatterns.forEach(pattern => {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const company = match[1];
      if (company && company.length > 2 && company.length < 50) {
        resumeData.companies.push(company.trim());
      }
    }
  });

  // Extract projects (look for project-related keywords)
  const projectKeywords = ['project', 'built', 'developed', 'created', 'designed', 'implemented'];
  const projectLines = lines.filter(line => {
    const lowerLine = line.toLowerCase();
    return projectKeywords.some(keyword => lowerLine.includes(keyword)) && 
           line.length > 20 && line.length < 200;
  });

  resumeData.projects = projectLines.slice(0, 10); // Limit to 10 projects

  // Extract education
  const educationKeywords = [
    'bachelor', 'master', 'phd', 'degree', 'university', 'college', 'institute',
    'computer science', 'engineering', 'mathematics', 'physics', 'business'
  ];

  const educationLines = lines.filter(line => {
    const lowerLine = line.toLowerCase();
    return educationKeywords.some(keyword => lowerLine.includes(keyword)) &&
           line.length > 10 && line.length < 100;
  });

  resumeData.education = educationLines.slice(0, 5);

  // Create summary from first few lines
  resumeData.summary = lines.slice(0, 5).join(' ').substring(0, 300);

  // Remove duplicates and clean up
  resumeData.skills = [...new Set(resumeData.skills)].slice(0, 20);
  resumeData.jobTitles = [...new Set(resumeData.jobTitles)].slice(0, 10);
  resumeData.companies = [...new Set(resumeData.companies)].slice(0, 10);

  console.log('🎯 Parsed resume data:', {
    skillsCount: resumeData.skills.length,
    jobTitlesCount: resumeData.jobTitles.length,
    companiesCount: resumeData.companies.length,
    projectsCount: resumeData.projects.length,
    educationCount: resumeData.education.length
  });

  return resumeData;
}

module.exports = router;