/**
 * 环境配置加载器
 * 负责从 .env 文件加载环境变量配置
 */
class EnvLoader {
    constructor() {
        this.config = {};
        this.loaded = false;
    }

    // 加载 .env 文件
    async loadEnv() {
        try {
            const response = await fetch('./.env');
            if (!response.ok) {
                console.warn('⚠️ .env 文件未找到，将使用默认配置');
                return false;
            }

            const envContent = await response.text();
            this.parseEnvContent(envContent);
            this.loaded = true;
            console.log('✅ 环境配置加载成功');
            return true;
        } catch (error) {
            console.warn('⚠️ 无法加载 .env 文件:', error.message);
            return false;
        }
    }

    // 解析 .env 文件内容
    parseEnvContent(content) {
        const lines = content.split('\n');
        
        for (const line of lines) {
            const trimmedLine = line.trim();
            
            // 跳过空行和注释行
            if (!trimmedLine || trimmedLine.startsWith('#')) {
                continue;
            }
            
            // 解析 KEY=VALUE 格式
            const equalIndex = trimmedLine.indexOf('=');
            if (equalIndex === -1) {
                continue;
            }
            
            const key = trimmedLine.substring(0, equalIndex).trim();
            const value = trimmedLine.substring(equalIndex + 1).trim();
            
            // 移除值两边的引号（如果有）
            const unquotedValue = value.replace(/^["']|["']$/g, '');
            
            this.config[key] = unquotedValue;
        }
    }

    // 获取配置值
    get(key, defaultValue = null) {
        return this.config[key] || defaultValue;
    }

    // 检查配置是否存在
    has(key) {
        return key in this.config;
    }

    // 获取所有配置
    getAll() {
        return { ...this.config };
    }

    // 检查是否已加载
    isLoaded() {
        return this.loaded;
    }

    // 获取API密钥
    getApiKey(provider = 'deepseek') {
        const keyMap = {
            'deepseek': 'DEEPSEEK_API_KEY',
            'openai': 'OPENAI_API_KEY',
            'custom': 'CUSTOM_API_KEY'
        };
        
        const envKey = keyMap[provider];
        if (!envKey) {
            console.warn(`⚠️ 未知的API提供商: ${provider}`);
            return null;
        }
        
        return this.get(envKey);
    }

    // 获取自定义API URL
    getCustomApiUrl() {
        return this.get('CUSTOM_API_URL');
    }
}

// 创建全局实例
window.envLoader = new EnvLoader();

// 导出类供其他模块使用
window.EnvLoader = EnvLoader;