import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const templateIdParam = req.nextUrl.searchParams.get("template_id");
  const templateId = Number(templateIdParam ?? 0);

  const content = {
    id: 1000,
    title: "医学论文投稿模板",
    children: [
      {
        id: 101,
        title: "论文基本信息",
        children: [
          { id: 1, title: "论文标题", type: "string" },
          { id: 2, title: "英文标题", type: "string" },
          { id: 3, title: "摘要字数", type: "number" },
          {
            id: 4,
            title: "论文学科分类",
            type: "select",
            options: ["基础医学", "临床医学", "公共卫生", "药学", "护理学"],
          },
          {
            id: 5,
            title: "研究类型",
            type: "select",
            options: ["原创性研究", "综述", "病例报告", "循证医学", "技术方法"],
          },
        ],
      },
      {
        id: 102,
        title: "作者信息",
        children: [
          { id: 6, title: "第一作者姓名", type: "string" },
          { id: 7, title: "通讯作者邮箱", type: "string" },
          { id: 8, title: "作者单位数量", type: "number" },
          {
            id: 9,
            title: "基金项目支持",
            type: "select",
            options: ["国家级", "省级", "市级", "院校级", "无基金支持"],
          },
        ],
      },
      {
        id: 103,
        title: "研究核心数据",
        children: [
          {
            id: 1031,
            title: "研究对象信息",
            children: [
              { id: 10, title: "样本总量", type: "number" },
              { id: 11, title: "男性样本数", type: "number" },
              { id: 12, title: "女性样本数", type: "number" },
              {
                id: 13,
                title: "伦理审批情况",
                type: "select",
                options: ["已通过", "未涉及", "豁免审批"],
              },
            ],
          },
          {
            id: 1032,
            title: "观测指标",
            children: [
              { id: 14, title: "主要终点指标", type: "string" },
              { id: 15, title: "次要终点指标", type: "string" },
              { id: 16, title: "随访时间(月)", type: "number" },
            ],
          },
        ],
      },
      {
        id: 104,
        title: "统计学方法",
        children: [
          {
            id: 17,
            title: "统计软件版本",
            type: "select",
            options: ["SPSS 26.0", "GraphPad Prism 9", "R 4.2", "Stata 17"],
          },
          { id: 18, title: "计量资料表达形式", type: "string" },
          {
            id: 19,
            title: "显著性水平",
            type: "select",
            options: ["P < 0.05", "P < 0.01", "P < 0.001"],
          },
        ],
      },
      {
        id: 105,
        title: "投稿与发表",
        children: [
          { id: 20, title: "目标期刊名称", type: "string" },
          { id: 21, title: "重复率要求(%)", type: "number" },
          { id: 22, title: "审稿人", type: "string" },
        ],
      },
    ],
  };

  return NextResponse.json({
    message: "success",
    data: {
      content: content,
    },
  });
}
