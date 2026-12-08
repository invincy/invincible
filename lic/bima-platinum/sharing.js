/* Financial fields keep their existing validation; scenario is optional presentation context. */
(function(root){
 const sharing=root.createPlanSharing({model:root.BimaPlatinumBenefits,keys:['age','ppt','term','bsa','mode','channel','existing'],numeric:['age','ppt','term','bsa'],booleans:['existing'],context:{scenario:['anniversary']},title:'LIC Bima Platinum',cover:r=>r.bsa});
 root.BimaSharing=sharing;
})(globalThis);
