/**
 * 生产环境 canonical / Open Graph 使用的站点根 URL。
 * 可在构建时通过 `PUBLIC_SITE_URL`（如 https://example.com）覆盖。
 */
export const siteOrigin = (
  typeof import.meta !== 'undefined' && import.meta.env?.PUBLIC_SITE_URL
    ? String(import.meta.env.PUBLIC_SITE_URL).replace(/\/$/, '')
    : 'https://cloudcreate.ai'
);

/** 站点工具与日常反馈联系邮箱 */
export const siteContactEmail = 'contact@cloudcreate.ai';

/** 公司官网与商务/游戏发行合作邮箱（与 about.cloudcreate.ai 对齐） */
export const siteServiceEmail = 'service@cloudcreate.ai';

/** 公司官网地址 */
export const siteAboutOrigin = 'https://about.cloudcreate.ai';

/** 站点源码仓库 */
export const siteGithubUrl = 'https://github.com/cloudcreate-ai/cloudcreate.ai';

/** GitHub 组织主页 */
export const siteGithubOrgUrl = 'https://github.com/cloudcreate-ai';

/** 运营主体信息（与 about.cloudcreate.ai 保持一致） */
export const siteCompany = {
  nameEn: 'Xiamen Cloud Creativity Technology Co., Ltd.',
  nameZh: '云上创意（厦门）科技有限公司',
  addressEn:
    'Building 16, Guanyinshan Business Operation Center, Siming District, Xiamen City, Fujian Province, China',
  addressZh: '中国福建省厦门市思明区观音山商务营运中心16号楼',
};
