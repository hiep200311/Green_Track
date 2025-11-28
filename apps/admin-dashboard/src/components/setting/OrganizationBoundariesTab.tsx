import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const OrganizationBoundariesTab = () => {
  const [scope1, setScope1] = useState({
    fixed: true,
    mobile: true,
    solidWaste: true,
    liquidWaste: true,
    organicWaste: true,
  });

  const [scope2, setScope2] = useState({
    utilities: true,
  });

  const [scope3, setScope3] = useState({
    distribution: true,
    supply: true,
    rawMaterials: true,
    transport: true,
    services: true,
  });

  const [offsets, setOffsets] = useState({
    recs: true,
    ghgOffsets: true,
  });

  const handleUpdate = () => {
    console.log("Updating boundaries:", { scope1, scope2, scope3, offsets });
    alert("Cập nhật thành công!");
  };

  const handleCancel = () => {
    // Reset logic would go here
    alert("Đã hủy thay đổi");
  };

  return (
    <div className="space-y-6">
      <div className="text-sm text-muted-foreground mb-4">
        Lựa chọn các nguồn phát thải và phương thức giảm thiểu khí thải liên
        quan đến dự án.
      </div>

      {/* Scope 1 */}
      <Card>
        <CardContent className="p-6 space-y-6">
          <h3 className="text-orange-500 font-medium">Phạm vi 1</h3>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base font-medium">Nguồn cố định</Label>
                <p className="text-sm text-muted-foreground">
                  Khí thải phát sinh từ việc đốt trực tiếp nhiên liệu hóa thạch
                  hoặc từ các thiết bị đốt cố định
                </p>
              </div>
              <Switch
                checked={scope1.fixed}
                onCheckedChange={(c) => setScope1({ ...scope1, fixed: c })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base font-medium">Nguồn di động</Label>
                <p className="text-sm text-muted-foreground">
                  Khí thải phát sinh từ tất cả các phương tiện sử dụng nhiên
                  liệu hóa thạch do công ty sở hữu hoặc kiểm soát
                </p>
              </div>
              <Switch
                checked={scope1.mobile}
                onCheckedChange={(c) => setScope1({ ...scope1, mobile: c })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base font-medium">Chất thải rắn</Label>
                <p className="text-sm text-muted-foreground">
                  Chất thải phát sinh từ hoạt động được xử lý hoặc xử lý bên
                  ngoài
                </p>
              </div>
              <Switch
                checked={scope1.solidWaste}
                onCheckedChange={(c) => setScope1({ ...scope1, solidWaste: c })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base font-medium">Chất thải lỏng</Label>
                <p className="text-sm text-muted-foreground">
                  Chất thải phát sinh từ hoạt động
                </p>
              </div>
              <Switch
                checked={scope1.liquidWaste}
                onCheckedChange={(c) =>
                  setScope1({ ...scope1, liquidWaste: c })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base font-medium">
                  Chất thải hữu cơ
                </Label>
                <p className="text-sm text-muted-foreground">
                  Chất thải từ các vật liệu hữu cơ
                </p>
              </div>
              <Switch
                checked={scope1.organicWaste}
                onCheckedChange={(c) =>
                  setScope1({ ...scope1, organicWaste: c })
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Scope 2 */}
      <Card>
        <CardContent className="p-6 space-y-6">
          <h3 className="text-purple-500 font-medium">Phạm vi 2</h3>

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-base font-medium">Tiện ích</Label>
              <p className="text-sm text-muted-foreground">
                Nguồn phát thải thông qua việc sử dụng các tiện ích
              </p>
            </div>
            <Switch
              checked={scope2.utilities}
              onCheckedChange={(c) => setScope2({ ...scope2, utilities: c })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Scope 3 */}
      <Card>
        <CardContent className="p-6 space-y-6">
          <h3 className="text-purple-600 font-medium">Phạm vi 3</h3>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base font-medium">Phân phối</Label>
                <p className="text-sm text-muted-foreground">
                  Nguồn phát thải từ việc phân phối hàng hóa, nguyên liệu và các
                  đầu vào khác
                </p>
              </div>
              <Switch
                checked={scope3.distribution}
                onCheckedChange={(c) =>
                  setScope3({ ...scope3, distribution: c })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base font-medium">Cung ứng</Label>
                <p className="text-sm text-muted-foreground">
                  Nguồn phát thải từ việc cung ứng hàng hóa, nguyên liệu và các
                  đầu vào khác
                </p>
              </div>
              <Switch
                checked={scope3.supply}
                onCheckedChange={(c) => setScope3({ ...scope3, supply: c })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base font-medium">Nguyên liệu thô</Label>
                <p className="text-sm text-muted-foreground">
                  Nguồn phát thải từ nguyên liệu thô
                </p>
              </div>
              <Switch
                checked={scope3.rawMaterials}
                onCheckedChange={(c) =>
                  setScope3({ ...scope3, rawMaterials: c })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base font-medium">Di chuyển</Label>
                <p className="text-sm text-muted-foreground">
                  Nguồn phát thải từ việc sử dụng phương tiện giao thông của các
                  đơn vị khác
                </p>
              </div>
              <Switch
                checked={scope3.transport}
                onCheckedChange={(c) => setScope3({ ...scope3, transport: c })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base font-medium">Dịch vụ</Label>
                <p className="text-sm text-muted-foreground">
                  Nguồn phát thải từ các dịch vụ của bên thứ ba
                </p>
              </div>
              <Switch
                checked={scope3.services}
                onCheckedChange={(c) => setScope3({ ...scope3, services: c })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Carbon Offsets */}
      <Card>
        <CardContent className="p-6 space-y-6">
          <h3 className="text-green-600 font-medium">
            Mô Hình Hóa Giảm Thiểu Carbon
          </h3>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base font-medium">
                  Chứng nhận năng lượng tái tạo (RECs) & Năng lượng xanh
                </Label>
                <p className="text-sm text-muted-foreground">
                  Bạn có mua chứng nhận năng lượng tái tạo (RECs) hoặc các sản
                  phẩm năng lượng xanh không?
                </p>
              </div>
              <Switch
                checked={offsets.recs}
                onCheckedChange={(c) => setOffsets({ ...offsets, recs: c })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base font-medium">Offsets</Label>
                <p className="text-sm text-muted-foreground">
                  Bạn có mua GHG offset không?
                </p>
              </div>
              <Switch
                checked={offsets.ghgOffsets}
                onCheckedChange={(c) =>
                  setOffsets({ ...offsets, ghgOffsets: c })
                }
              />
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-6">
            <Button
              variant="ghost"
              onClick={handleCancel}
              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            >
              Hủy
            </Button>
            <Button
              className="bg-blue-600 hover:bg-blue-700"
              onClick={handleUpdate}
            >
              Cập nhật
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OrganizationBoundariesTab;
